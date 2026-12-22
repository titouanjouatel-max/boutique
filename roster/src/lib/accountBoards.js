import { base44 } from "@/api/base44Client";

const PAGE = 500;

/** Rattache les catégories sans tableau au premier tableau de leur espace (créé si besoin). */
export async function migrateAccountBoards(workspaces, groups, boards, teamId) {
  const { AccountBoard, AccountGroup } = base44.entities;
  const nextBoards = [...boards];
  let nextGroups = groups;

  for (const workspace of workspaces) {
    const orphans = nextGroups.filter((g) => g.workspace_id === workspace.id && !g.board_id);
    if (!orphans.length) continue;

    let board = nextBoards.find((b) => b.workspace_id === workspace.id);
    if (!board) {
      board = await AccountBoard.create({
        name: "Tableau principal",
        workspace_id: workspace.id,
        team_id: teamId,
      });
      nextBoards.push(board);
    }

    const updates = orphans.map((g) => ({ id: g.id, board_id: board.id }));
    for (let i = 0; i < updates.length; i += PAGE) {
      await AccountGroup.bulkUpdate(updates.slice(i, i + PAGE));
    }
    const ids = new Set(orphans.map((g) => g.id));
    nextGroups = nextGroups.map((g) => (ids.has(g.id) ? { ...g, board_id: board.id } : g));
  }

  return { boards: nextBoards, groups: nextGroups };
}

/** Supprime un tableau, ses catégories et leurs comptes. Retourne les ids des catégories. */
export async function deleteAccountBoard(board) {
  const { AccountBoard, AccountGroup, SocialAccount } = base44.entities;
  const scope = { board_id: board.id, workspace_id: board.workspace_id };

  const ids = [];
  let page;
  do {
    page = await AccountGroup.filter(scope, "id", PAGE, ids.length);
    ids.push(...page.map((g) => g.id));
  } while (page.length === PAGE);

  for (const group_id of ids) await SocialAccount.deleteMany({ group_id });
  await AccountGroup.deleteMany(scope);
  await AccountBoard.delete(board.id);
  return ids;
}
