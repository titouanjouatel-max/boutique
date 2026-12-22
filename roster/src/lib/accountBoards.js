import { base44 } from "@/api/base44Client";
import { bulkUpdateAll, listAll } from "@/lib/accountColumnOptionsStore";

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
    await bulkUpdateAll(AccountGroup, updates);
    const ids = new Set(orphans.map((g) => g.id));
    nextGroups = nextGroups.map((g) => (ids.has(g.id) ? { ...g, board_id: board.id } : g));
  }

  return { boards: nextBoards, groups: nextGroups };
}

/** Supprime un tableau, ses catégories et leurs comptes. Retourne les ids des catégories. */
export async function deleteAccountBoard(board) {
  const { AccountBoard, AccountGroup, SocialAccount } = base44.entities;
  const scope = { board_id: board.id, workspace_id: board.workspace_id };

  const ids = (await listAll(AccountGroup, scope)).map((g) => g.id);
  for (const group_id of ids) await SocialAccount.deleteMany({ group_id });
  await AccountGroup.deleteMany(scope);
  await AccountBoard.delete(board.id);
  return ids;
}
