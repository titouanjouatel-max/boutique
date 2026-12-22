import { useCallback, useEffect, useState } from "react";
import { useOutletContext } from "react-router-dom";
import { DragDropContext } from "@hello-pangea/dnd";
import { FolderPlus, LayoutGrid, List } from "lucide-react";
import { base44 } from "@/api/base44Client";
import AccountFilter from "@/components/comptes/AccountFilter";
import AccountHideFilter from "@/components/comptes/AccountHideFilter";
import AccountQuickFilters from "@/components/comptes/AccountQuickFilters";
import BulkActionsBar from "@/components/comptes/BulkActionsBar";
import ConfirmDeleteDialog from "@/components/comptes/ConfirmDeleteDialog";
import KanbanBoard from "@/components/comptes/KanbanBoard";
import NewGroupDialog from "@/components/comptes/NewGroupDialog";
import SortableGroupList from "@/components/comptes/SortableGroupList";
import WorkspaceHome from "@/components/comptes/WorkspaceHome";
import WorkspaceSidebar from "@/components/comptes/WorkspaceSidebar";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import useAccountBoards from "@/hooks/use-account-boards";
import { migrateAccountBoards } from "@/lib/accountBoards";
import {
  accountColumns,
  accountColumnType,
  DEFAULT_ACCOUNT_COLUMNS,
  DEFAULT_COLUMN_TYPES,
  DEFAULT_STATUS_OPTIONS,
} from "@/lib/accountColumns";
import {
  emptyFilter,
  emptyHidden,
  hiddenGroupIds,
  isFilterActive,
  matchAccount,
  UNASSIGNED,
  visibleGroups,
} from "@/lib/accountFilter";
import addCategoryColumn from "@/lib/addCategoryColumn";
import { recordCategoryEvent } from "@/lib/categoryActivity";
import { KANBAN_ENABLED } from "@/lib/features";
import { GROUP_COLOR_KEYS } from "@/lib/groupColors";
import { sortGroups } from "@/lib/groupOrder";
import { descendantIds } from "@/lib/groupTree";
import { cleanHandle } from "@/lib/handle";
import { moveItem } from "@/lib/moveItem";
import renameAccountColumn from "@/lib/renameAccountColumn";
import { renameKey } from "@/lib/renameKey";
import saveAccountStatusOptions from "@/lib/saveAccountStatusOptions";
import { formatTag, parseTag } from "@/lib/tags";
import { canEdit } from "@/lib/team";
import { cn } from "@/lib/utils";

const { AccountBoard, AccountColumnOptions, AccountGroup, SocialAccount, Workspace } =
  base44.entities;

const SAVE_ERROR = "La dernière modification n’a pas pu être enregistrée. Rechargez la page.";

const mergeById = (rows, updates) => {
  const byId = new Map(updates.map((u) => [u.id, u]));
  return rows.map((row) => (byId.has(row.id) ? { ...row, ...byId.get(row.id) } : row));
};

const isTeamGroup = (g, teamId) => g.team_id === teamId || g.created_by_id === teamId;

export default function Comptes() {
  const { user, members = [] } = useOutletContext() || {};
  const editable = canEdit(user, "comptes");
  const teamId = user?.team_id || user?.id;
  const actorName =
    user?.pseudo || user?.nickname || user?.full_name || user?.email || "Membre";

  const [groups, setGroups] = useState([]);
  const [accounts, setAccounts] = useState([]);
  const [columnOptions, setColumnOptions] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [view, setView] = useState("list");
  const [confirm, setConfirm] = useState({ open: false, type: null, target: null });
  const [groupDialog, setGroupDialog] = useState({ open: false, parent_id: null });
  const [filter, setFilter] = useState(emptyFilter);
  const [hidden, setHidden] = useState(emptyHidden);
  const [selected, setSelected] = useState([]);
  const [workspaces, setWorkspaces] = useState([]);
  const [workspaceId, setWorkspaceId] = useState(
    () => localStorage.getItem("comptes_ws") || null
  );

  const removeGroups = (ids) => {
    setGroups((list) => list.filter((g) => !ids.includes(g.id)));
    setAccounts((list) => list.filter((a) => !ids.includes(a.group_id)));
    const removed = accounts.filter((a) => ids.includes(a.group_id)).map((a) => a.id);
    setSelected((list) => list.filter((id) => !removed.includes(id)));
  };

  const { setBoards, workspaceBoards, activeBoard, enterWorkspace, selectBoard, manageBoard } =
    useAccountBoards({
      workspaceId,
      teamId,
      editable,
      resetSelection: () => {
        setSelected([]);
        setFilter(emptyFilter);
      },
      onDeleted: removeGroups,
    });

  const load = useCallback(async () => {
    if (!teamId) return;
    const [workspaceRows, groupRows, accountRows, boardRows, optionRows] = await Promise.all([
      Workspace.list("created_date", 200),
      AccountGroup.list("created_date", 500),
      SocialAccount.list("created_date", 1000),
      AccountBoard.filter({ team_id: teamId }, "created_date", 1000),
      AccountColumnOptions.filter({ team_id: teamId }, "updated_date", 500),
    ]);

    const shared = Object.fromEntries(optionRows.map((o) => [o.column_name, o.options]));
    setColumnOptions(shared);

    let nextWorkspaces = workspaceRows;
    let nextGroups = groupRows;
    const orphans = groupRows.filter((g) => !g.workspace_id);
    // En lecture seule, la base refuse les écritures : on affiche les données telles quelles.
    if (editable && (orphans.length || !workspaceRows.length)) {
      let target = workspaceRows[0];
      if (!target) {
        target = await Workspace.create({ name: "Espace principal", team_id: teamId });
        nextWorkspaces = [target];
      }
      const workspace_id = target.id;
      await Promise.all(orphans.map((g) => AccountGroup.update(g.id, { workspace_id })));
      nextGroups = groupRows.map((g) => (g.workspace_id ? g : { ...g, workspace_id }));
    }

    const migrated = editable
      ? await migrateAccountBoards(nextWorkspaces, nextGroups, boardRows, teamId)
      : { boards: boardRows, groups: nextGroups };
    setBoards(migrated.boards);
    setWorkspaces(nextWorkspaces);
    setWorkspaceId((id) =>
      nextWorkspaces.some((w) => w.id === id) ? id : nextWorkspaces[0]?.id || null
    );
    setGroups(
      migrated.groups.map((g) => {
        if (!isTeamGroup(g, teamId)) return g;
        return {
          ...g,
          status_options_by_column: { ...g.status_options_by_column, ...shared },
          ...(shared.Status ? { status_options: shared.Status } : {}),
        };
      })
    );
    setAccounts(accountRows);
    setLoading(false);
  }, [teamId, editable, setBoards]);

  useEffect(() => {
    load().catch(() => {
      setError("Chargement impossible. Rechargez la page.");
      setLoading(false);
    });
  }, [load]);

  /** Écriture en arrière-plan : l'échec s'affiche en haut de la page. */
  const persist = async (promise) => {
    try {
      await promise;
    } catch {
      setError(SAVE_ERROR);
    }
  };

  /** Historique : son échec n'annule jamais l'action qui vient de réussir. */
  const logEvent = async (groupId, eventType, message, targetName, sourceGroups = groups) => {
    try {
      await recordCategoryEvent({
        groupId,
        groups: sourceGroups,
        teamId,
        actorName,
        eventType,
        message,
        targetName,
      });
    } catch (err) {
      console.error("Événement non enregistré :", err);
    }
  };

  // --- Espaces ---------------------------------------------------------------

  const selectWorkspace = (id) => {
    setWorkspaceId(id);
    localStorage.setItem("comptes_ws", id);
    enterWorkspace(id);
  };

  const createWorkspace = async (name) => {
    const workspace = await Workspace.create({ name, team_id: teamId });
    setWorkspaces((list) => [...list, workspace]);
    selectWorkspace(workspace.id);
  };

  const currentWorkspace = workspaces.find((w) => w.id === workspaceId);

  const renameWorkspace = async (name) => {
    if (!editable || !currentWorkspace) return;
    await Workspace.update(currentWorkspace.id, { name });
    setWorkspaces((list) => mergeById(list, [{ id: currentWorkspace.id, name }]));
  };

  const doDeleteWorkspace = async (workspace) => {
    const ids = groups.filter((g) => g.workspace_id === workspace.id).map((g) => g.id);
    const boardIds = workspaceBoards.map((b) => b.id);
    await Promise.all(
      accounts.filter((a) => ids.includes(a.group_id)).map((a) => SocialAccount.delete(a.id))
    );
    await Promise.all(ids.map((id) => AccountGroup.delete(id)));
    await Promise.all(boardIds.map((id) => AccountBoard.delete(id)));
    await Workspace.delete(workspace.id);

    removeGroups(ids);
    setBoards((list) => list.filter((b) => !boardIds.includes(b.id)));
    const remaining = workspaces.filter((w) => w.id !== workspace.id);
    setWorkspaces(remaining);
    if (remaining.length) {
      selectWorkspace(remaining[0].id);
    } else {
      setWorkspaceId(null);
      localStorage.removeItem("comptes_ws");
    }
  };

  // --- Catégories ------------------------------------------------------------

  const wsGroups = groups.filter(
    (g) => g.workspace_id === workspaceId && activeBoard && g.board_id === activeBoard.id
  );
  const wsGroupIds = new Set(wsGroups.map((g) => g.id));
  const wsAccounts = accounts.filter((a) => wsGroupIds.has(a.group_id));
  const allColumns = [...new Set(wsGroups.flatMap(accountColumns))];

  const filtering = isFilterActive(filter);
  const concealedGroups = hiddenGroupIds(wsGroups, hidden.groups);
  const concealedAccounts = hidden.tags.length > 0 || hidden.managers.length > 0;
  const unhiddenGroups = wsGroups.filter((g) => !concealedGroups.has(g.id));
  const unhiddenAccounts = wsAccounts.filter(
    (a) =>
      !concealedGroups.has(a.group_id) &&
      !hidden.managers.includes(a.manager_id || UNASSIGNED) &&
      !Object.values(a.custom_fields || {}).some((value) => hidden.tags.includes(value))
  );
  const shownAccounts = filtering
    ? unhiddenAccounts.filter((a) => matchAccount(a, filter))
    : unhiddenAccounts;
  const shownGroups =
    filtering || concealedAccounts
      ? visibleGroups(unhiddenGroups, shownAccounts, filter.search)
      : unhiddenGroups;
  const roots = shownGroups.filter((g) => !g.parent_id);

  const patchGroup = (id, data) => setGroups((list) => mergeById(list, [{ id, ...data }]));

  const createGroup = (parent_id = null) => setGroupDialog({ open: true, parent_id });

  const submitGroup = async (name) => {
    if (!activeBoard) throw new Error("Créez d’abord un tableau.");
    const { parent_id } = groupDialog;
    let color;
    if (parent_id) {
      color = groups.find((g) => g.id === parent_id)?.color;
    } else {
      const used = wsGroups.filter((g) => !g.parent_id).map((g) => g.color);
      color = GROUP_COLOR_KEYS.find((key) => key !== "none" && !used.includes(key));
      if (!color) throw new Error("Toutes les couleurs sont déjà utilisées.");
    }
    const orders = wsGroups
      .filter((g) => (g.parent_id || null) === parent_id)
      .map((g) => g.sort_order)
      .filter(Number.isFinite);
    const statusOptions = columnOptions.Status ?? DEFAULT_STATUS_OPTIONS;

    const g = await AccountGroup.create({
      name,
      ...(color ? { color } : {}),
      team_id: teamId,
      workspace_id: workspaceId,
      board_id: activeBoard.id,
      sort_order: Math.max(-1, ...orders) + 1,
      columns: [...DEFAULT_ACCOUNT_COLUMNS],
      column_types: { ...DEFAULT_COLUMN_TYPES },
      status_options: statusOptions,
      status_options_by_column: { ...columnOptions, Status: statusOptions },
      ...(parent_id ? { parent_id } : {}),
    });
    const nextGroups = [...groups, g];
    setGroups(nextGroups);
    await logEvent(
      g.id,
      "category_created",
      `Catégorie « ${g.name} » ajoutée`,
      g.name,
      nextGroups
    );
  };

  const updateGroup = async (group, data) => {
    try {
      await AccountGroup.update(group.id, data);
    } catch (err) {
      setError(SAVE_ERROR);
      throw err;
    }
    patchGroup(group.id, data);
    const name = data.name || group.name;
    await logEvent(group.id, "category_updated", `Catégorie « ${name} » modifiée`, name);
  };

  const deleteGroup = (target) => setConfirm({ open: true, type: "group", target });

  const doDeleteGroup = async (group) => {
    await logEvent(
      group.id,
      "category_deleted",
      `Catégorie « ${group.name} » et son contenu supprimés`,
      group.name
    );
    const ids = descendantIds(group.id, groups);
    for (const account of accounts.filter((a) => ids.includes(a.group_id))) {
      await SocialAccount.delete(account.id);
    }
    for (const id of ids) await AccountGroup.delete(id);
    removeGroups(ids);
  };

  const reorderGroups = ({ source, destination, draggableId }) => {
    if (!destination || destination.droppableId !== source.droppableId) return;
    if (destination.index === source.index) return;
    const moved = groups.find((g) => g.id === draggableId);
    if (!moved) return;
    const siblings = (list) =>
      sortGroups(
        list.filter(
          (g) =>
            (g.parent_id || null) === (moved.parent_id || null) && g.board_id === moved.board_id
        )
      ).map((g) => g.id);
    // Les index viennent de la liste affichée : des catégories peuvent être masquées.
    const target = siblings(shownGroups)[destination.index];
    const ids = moveItem(siblings(groups), moved.id, target);
    if (!ids) return;
    const updates = ids.map((id, sort_order) => ({ id, sort_order }));
    setGroups((list) => mergeById(list, updates));
    persist(
      AccountGroup.bulkUpdate(updates).then(() =>
        logEvent(
          moved.id,
          "category_reordered",
          `Catégorie « ${moved.name} » déplacée`,
          moved.name
        )
      )
    );
  };

  // --- Colonnes --------------------------------------------------------------

  const saveGroup = (group, data) => {
    patchGroup(group.id, data);
    return persist(AccountGroup.update(group.id, data));
  };

  const reorderColumns = (group, columns) => saveGroup(group, { columns });

  const reorderCategoryColumns = (group, category_columns) =>
    saveGroup(group, { category_columns });

  const updateColumnWidth = (group, column, width) =>
    saveGroup(group, { column_widths: { ...group.column_widths, [column]: width } });

  const renameColumn = async (group, oldName, newName) => {
    if (!editable) return;
    const data = await renameAccountColumn(group.id, oldName, newName, (batch) =>
      setAccounts((list) => mergeById(list, batch))
    );
    patchGroup(group.id, data);
    await logEvent(
      group.id,
      "column_renamed",
      `Colonne « ${oldName} » renommée en « ${newName} »`,
      newName
    );
  };

  const updateStatusOptions = async (group, column, options) => {
    if (!editable) return;
    await saveAccountStatusOptions(
      group,
      column,
      options,
      (batch) => setAccounts((list) => mergeById(list, batch)),
      teamId
    );
    setColumnOptions((shared) => ({ ...shared, [column]: options }));
    setGroups((list) =>
      list.map((g) => {
        const concerned =
          isTeamGroup(g, teamId) &&
          accountColumns(g).includes(column) &&
          accountColumnType(g, column) === "status";
        if (!concerned) return g;
        return {
          ...g,
          status_options_by_column: { ...g.status_options_by_column, [column]: options },
          ...(column === "Status" ? { status_options: options } : {}),
        };
      })
    );
  };

  const createCategoryColumn = async (group, name, type) => {
    if (!editable) return;
    patchGroup(group.id, await addCategoryColumn(group.id, name, type));
  };

  const updateCategoryColumnWidth = (group, column, width, persisted) => {
    if (!editable) return;
    const category_column_widths = {
      ...group.category_column_widths,
      [column]: Math.min(480, Math.max(80, width)),
    };
    if (persisted) saveGroup(group, { category_column_widths });
    else patchGroup(group.id, { category_column_widths });
  };

  const renameCategoryColumn = async (group, oldName, newName) => {
    const columns = group.category_columns || [];
    const taken = columns.some(
      (c) => c !== oldName && c.toLocaleLowerCase() === newName.toLocaleLowerCase()
    );
    if (taken) throw new Error("Une colonne porte déjà ce nom.");

    const data = {
      category_columns: columns.map((c) => (c === oldName ? newName : c)),
      category_column_types: renameKey(
        { [oldName]: "text", ...group.category_column_types },
        oldName,
        newName
      ),
      category_status_options_by_column: renameKey(
        group.category_status_options_by_column,
        oldName,
        newName
      ),
      category_column_widths: renameKey(group.category_column_widths, oldName, newName),
    };
    const children = groups
      .filter((g) => g.parent_id === group.id && oldName in (g.category_fields || {}))
      .map((g) => ({
        id: g.id,
        category_fields: renameKey(g.category_fields, oldName, newName),
      }));
    setGroups((list) => mergeById(list, [{ id: group.id, ...data }, ...children]));
    await persist(
      Promise.all([
        AccountGroup.update(group.id, data),
        ...(children.length ? [AccountGroup.bulkUpdate(children)] : []),
      ])
    );
  };

  // --- Comptes ---------------------------------------------------------------

  const createAccount = async (group_id, data) => {
    const a = await SocialAccount.create({ group_id, team_id: teamId, ...data });
    setAccounts((list) => [...list, a]);
    await logEvent(group_id, "account_created", `Compte ${a.handle} ajouté`, a.handle);
  };

  const updateAccount = async (account, data) => {
    setAccounts((list) => mergeById(list, [{ id: account.id, ...data }]));
    try {
      await SocialAccount.update(account.id, data);
    } catch (err) {
      const previous = Object.fromEntries(Object.keys(data).map((key) => [key, account[key]]));
      setAccounts((list) => mergeById(list, [{ id: account.id, ...previous }]));
      setError(SAVE_ERROR);
      throw err;
    }
    await logEvent(
      account.group_id,
      "account_updated",
      `Compte ${account.handle} modifié`,
      account.handle
    );
  };

  const deleteAccount = (target) => setConfirm({ open: true, type: "account", target });

  const doDeleteAccount = async (account) => {
    setAccounts((list) => list.filter((a) => a.id !== account.id));
    setSelected((list) => list.filter((id) => id !== account.id));
    await SocialAccount.delete(account.id);
    await logEvent(
      account.group_id,
      "account_deleted",
      `Compte ${account.handle} supprimé`,
      account.handle
    );
  };

  // --- Sélection -------------------------------------------------------------

  const selectedAccounts = accounts.filter((a) => selected.includes(a.id));

  const logSelection = (eventType, message, targetName) =>
    Promise.all(
      [...new Set(selectedAccounts.map((a) => a.group_id))].map((groupId) =>
        logEvent(groupId, eventType, message, targetName)
      )
    );

  const updateSelectedTagColor = async (column, color) => {
    const updates = selectedAccounts.flatMap((a) => {
      const { label } = parseTag(a.custom_fields?.[column] || "");
      if (!label) return [];
      const custom_fields = { ...a.custom_fields, [column]: formatTag(label, color) };
      return [{ id: a.id, custom_fields }];
    });
    if (!updates.length) return;
    setAccounts((list) => mergeById(list, updates));
    await persist(
      SocialAccount.bulkUpdate(updates).then(() =>
        logSelection(
          "accounts_updated",
          `Couleur du tag « ${column} » modifiée pour ${updates.length} ${
            updates.length > 1 ? "comptes" : "compte"
          }`,
          column
        )
      )
    );
  };

  const doDeleteSelected = async () => {
    const n = selected.length;
    setAccounts((list) => list.filter((a) => !selected.includes(a.id)));
    setSelected([]);
    await Promise.all(selected.map((id) => SocialAccount.delete(id)));
    await logSelection(
      "accounts_deleted",
      n > 1 ? `${n} comptes supprimés` : `${n} compte supprimé`
    );
  };

  const selection = editable
    ? {
        has: (id) => selected.includes(id),
        toggle: (id) =>
          setSelected((list) =>
            list.includes(id) ? list.filter((x) => x !== id) : [...list, id]
          ),
        setMany: (ids, on) =>
          setSelected((list) => {
            const others = list.filter((id) => !ids.includes(id));
            return on ? [...others, ...ids] : others;
          }),
        applyTagColor: updateSelectedTagColor,
      }
    : null;

  const actions = {
    createGroup,
    updateGroup,
    deleteGroup,
    createAccount,
    updateAccount,
    deleteAccount,
    reorderColumns,
    reorderCategoryColumns,
    updateColumnWidth,
    renameColumn,
    updateStatusOptions,
    createCategoryColumn,
    updateCategoryColumnWidth,
    renameCategoryColumn,
    activity: { teamId, actorName },
  };

  const handleConfirm = () => {
    const remove = {
      group: doDeleteGroup,
      workspace: doDeleteWorkspace,
      account: doDeleteAccount,
      bulk: doDeleteSelected,
    }[confirm.type];
    persist(remove(confirm.target));
  };

  const showKanban = KANBAN_ENABLED && view === "kanban";

  const confirmText = {
    group: { label: confirm.target?.name, description: "et tout son contenu seront supprimés." },
    workspace: {
      label: confirm.target?.name,
      description: "et tout son contenu seront supprimés.",
    },
    account: { label: cleanHandle(confirm.target?.handle), description: "sera supprimé." },
    bulk: {
      label: `${confirm.target} ${confirm.target > 1 ? "comptes" : "compte"}`,
      description: "seront supprimés.",
    },
  }[confirm.type];

  return (
    <div className="flex flex-col md:flex-row min-h-screen">
      <WorkspaceSidebar
        workspaces={workspaces}
        currentId={workspaceId}
        onSelect={selectWorkspace}
        onCreate={createWorkspace}
        editable={editable}
        loading={loading}
        boards={workspaceBoards}
        activeBoardId={activeBoard?.id}
        onSelectBoard={selectBoard}
        onManageBoard={manageBoard}
      />
      <div className="flex-1 min-w-0 p-4 lg:p-6 overflow-x-auto">
        {error && (
          <p role="alert" className="mb-4 text-sm text-destructive">
            {error}
          </p>
        )}
        {!loading && !activeBoard ? (
          <WorkspaceHome
            workspace={currentWorkspace}
            boards={workspaceBoards}
            groups={groups}
            accounts={accounts}
            onOpenBoard={selectBoard}
            editable={editable}
            onRename={renameWorkspace}
            onDelete={() =>
              setConfirm({ open: true, type: "workspace", target: currentWorkspace })
            }
          />
        ) : (
          <>
            <div className="flex flex-wrap items-start justify-between gap-4 mb-6">
              <div>
                <p className="text-xs text-muted-foreground">{currentWorkspace?.name}</p>
                <h1 className="text-2xl font-heading font-semibold">
                  {activeBoard?.name || "Comptes"}
                </h1>
              </div>
              <div className={cn("flex flex-wrap items-center gap-2", !activeBoard && "hidden")}>
                <AccountQuickFilters members={members} value={filter} onChange={setFilter} />
                <AccountFilter
                  accounts={wsAccounts}
                  columns={allColumns}
                  value={filter}
                  onChange={setFilter}
                />
                <AccountHideFilter
                  groups={wsGroups}
                  accounts={wsAccounts}
                  members={members}
                  value={hidden}
                  onChange={setHidden}
                />
                <Tabs value={view} onValueChange={setView}>
                  <TabsList>
                    <TabsTrigger value="list" className="gap-2">
                      <List className="w-4 h-4" />
                      Liste
                    </TabsTrigger>
                    {KANBAN_ENABLED && (
                      <TabsTrigger value="kanban" className="gap-2">
                        <LayoutGrid className="w-4 h-4" />
                        Kanban
                      </TabsTrigger>
                    )}
                  </TabsList>
                </Tabs>
              </div>
            </div>

            {loading && <p className="text-sm text-muted-foreground">Chargement…</p>}
            {!loading && roots.length === 0 && (
              <p className="text-sm text-muted-foreground">
                Créez une catégorie (ex. « iPhone 1 »), puis ses sous-catégories « TikTok » et «
                Instagram » pour y ajouter vos comptes.
              </p>
            )}
            {!loading && roots.length > 0 && showKanban && (
              <KanbanBoard
                groups={shownGroups}
                accounts={shownAccounts}
                actions={actions}
                members={members}
                selection={selection}
              />
            )}
            {!loading && roots.length > 0 && !showKanban && (
              <DragDropContext onDragEnd={reorderGroups}>
                <SortableGroupList
                  groups={shownGroups}
                  accounts={shownAccounts}
                  actions={actions}
                  members={members}
                  editable={editable}
                  selection={selection}
                  sortable={!filtering}
                />
              </DragDropContext>
            )}
            {!loading && activeBoard && editable && (
              <Button variant="outline" className="mt-4" onClick={() => createGroup(null)}>
                <FolderPlus />
                Ajouter un groupe
              </Button>
            )}

            {selection && (
              <BulkActionsBar
                accounts={accounts}
                groups={groups}
                selectedIds={selected}
                members={members}
                columns={allColumns}
                onUpdate={updateAccount}
                onDelete={() =>
                  setConfirm({ open: true, type: "bulk", target: selected.length })
                }
                onClear={() => setSelected([])}
              />
            )}

            <NewGroupDialog
              open={groupDialog.open}
              isChild={!!groupDialog.parent_id}
              onOpenChange={(open) => setGroupDialog((dialog) => ({ ...dialog, open }))}
              onSubmit={submitGroup}
            />
          </>
        )}

        {/* Hors du fragment du tableau : sert aussi à supprimer l'espace depuis son accueil. */}
        <ConfirmDeleteDialog
          open={confirm.open}
          onOpenChange={(open) => setConfirm((state) => ({ ...state, open }))}
          label={confirmText?.label}
          description={confirmText?.description}
          onConfirm={handleConfirm}
        />
      </div>
    </div>
  );
}
