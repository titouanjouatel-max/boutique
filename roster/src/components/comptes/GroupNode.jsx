import { useRef, useState } from "react";
import { ChevronDown, ChevronRight, FolderPlus, GripVertical, Trash2, X } from "lucide-react";
import AccountItem from "@/components/comptes/AccountItem";
import AddColumnButton from "@/components/comptes/AddColumnButton";
import CategoryColumns from "@/components/comptes/CategoryColumns";
import CategoryColumnsHeader from "@/components/comptes/CategoryColumnsHeader";
import ColumnHeaderCell from "@/components/comptes/ColumnHeaderCell";
import ColumnTypeMenu from "@/components/comptes/ColumnTypeMenu";
import GroupColorButton from "@/components/comptes/GroupColorButton";
import GroupNameEditor from "@/components/comptes/GroupNameEditor";
import InlineAccountCreator from "@/components/comptes/InlineAccountCreator";
import TagColumnsViewport from "@/components/comptes/TagColumnsViewport";
import TreeBranch from "@/components/comptes/TreeBranch";
import { Button } from "@/components/ui/button";
import {
  ACCOUNT_NAME_COLUMN,
  accountColumns,
  accountColumnType,
  accountNameColumns,
  accountNameVisible,
  DEFAULT_ACCOUNT_COLUMNS,
} from "@/lib/accountColumns";
import { buildSuggestions } from "@/lib/columnSuggestions";
import { groupColor } from "@/lib/groupColors";
import { descendantIds } from "@/lib/groupTree";
import { moveItem } from "@/lib/moveItem";
import { cn } from "@/lib/utils";

const plural = (count, word) => `${count} ${word}${count > 1 ? "s" : ""}`;

export default function GroupNode({
  group,
  groups,
  accounts,
  actions,
  members = [],
  editable = true,
  dragHandleProps,
  renderChildren,
  grouped = false,
  firstSibling = false,
  lastSibling = false,
}) {
  const storageKey = "account-group-open:" + group.id;
  const [open, setOpen] = useState(() => localStorage.getItem(storageKey) !== "false");
  const [draftWidths, setDraftWidths] = useState({});
  const draggedColumn = useRef(null);

  const c = groupColor(group.color);
  const isRoot = !group.parent_id;
  const owner = isRoot ? null : groups.find((g) => g.id === group.parent_id);
  const children = groups.filter((g) => g.parent_id === group.id);
  const items = accounts.filter((a) => a.group_id === group.id);
  const branch = descendantIds(group.id, groups);
  const categoryTotal = branch.length - 1;
  const total = accounts.filter((a) => branch.includes(a.group_id)).length;
  const summary = `${plural(categoryTotal, "catégorie")} · ${plural(total, "compte")}`;
  const canCreate = editable && !isRoot && children.length === 0;

  const columns = accountColumns(group);
  const showAccountName = accountNameVisible(group);
  const accountNameType = accountColumnType(group, ACCOUNT_NAME_COLUMN);
  const columnWidths = Object.fromEntries(
    columns.map((col) => [col, draftWidths[col] ?? group.column_widths?.[col] ?? 128])
  );
  const columnTypes = Object.fromEntries(
    columns.map((col) => [col, accountColumnType(group, col)])
  );
  const suggestions = buildSuggestions(columns, accounts);

  const toggle = () => {
    localStorage.setItem(storageKey, String(!open));
    setOpen(!open);
  };

  // Garde le marqueur « nom masqué » quand la liste des colonnes change.
  const withNameState = (next) =>
    showAccountName ? next : accountNameColumns({ ...group, columns: next }, false);

  const setColumnType = (column, type) =>
    actions.updateGroup(group, { column_types: { ...group.column_types, [column]: type } });

  const addColumn = (name, type) => {
    if (name.toLowerCase() === "accounts") {
      return actions.updateGroup(group, {
        columns: accountNameColumns(group, true),
        column_types: { ...group.column_types, [ACCOUNT_NAME_COLUMN]: type },
      });
    }
    return actions.updateGroup(group, {
      columns: withNameState([...new Set([...columns, name])]),
      column_types: { ...group.column_types, [name]: type },
    });
  };

  const reorderColumn = (source, target) => {
    const next = editable && moveItem(columns, source, target);
    if (next) actions.reorderColumns(group, withNameState(next));
  };

  const columnProps = {
    columns,
    columnTypes,
    columnWidths,
    suggestions,
    accountNameVisible: showAccountName,
    onColumnDrop: reorderColumn,
  };
  const Chevron = open ? ChevronDown : ChevronRight;

  return (
    <div
      className={cn(
        !(isRoot && open) && !grouped && "border-l-4 rounded-xl bg-background",
        !(isRoot && open) && !grouped && [c.border, c.edge]
      )}
    >
      <div
        className={cn(
          "flex items-center gap-2",
          isRoot && open
            ? "min-h-16 px-1 py-2 bg-transparent"
            : [
                c.header,
                "px-3",
                open ? "h-11" : isRoot ? "min-h-20 py-2" : "h-14",
                grouped
                  ? [
                      "rounded-r-lg border-l-4",
                      c.border,
                      c.edge,
                      open
                        ? "rounded-l-lg"
                        : [firstSibling && "rounded-tl-lg", lastSibling && "rounded-bl-lg"],
                    ]
                  : open
                    ? "rounded-t-xl"
                    : "rounded-xl",
              ]
        )}
      >
        <div className={isRoot ? "contents" : "flex w-48 shrink-0 items-center gap-1"}>
          {dragHandleProps && (
            <span
              {...dragHandleProps}
              title="Déplacer"
              aria-label="Déplacer"
              className="shrink-0 cursor-grab text-muted-foreground"
            >
              <GripVertical className="w-4 h-4" />
            </span>
          )}
          <button
            type="button"
            onClick={toggle}
            aria-expanded={open}
            aria-label={open ? "Replier" : "Déplier"}
            className="shrink-0 text-muted-foreground hover:text-foreground"
          >
            <Chevron className={isRoot ? "w-5 h-5" : "w-4 h-4"} />
          </button>
          <div
            className={cn(
              "group/title min-w-0 flex-1",
              isRoot && open && "flex items-center gap-3"
            )}
          >
            <GroupNameEditor
              group={group}
              onSave={actions.updateGroup}
              editable={editable}
              prominent={isRoot}
              className={isRoot ? c.text : ""}
            />
            {isRoot && (
              <p
                className={cn(
                  "text-xs text-muted-foreground",
                  open && "shrink-0 opacity-0 transition-opacity group-hover/title:opacity-100"
                )}
              >
                {summary}
              </p>
            )}
          </div>
          {!isRoot && (
            <span
              title={plural(total, "compte")}
              className="flex h-5 min-w-5 shrink-0 items-center justify-center rounded bg-muted px-1.5 text-[11px]"
            >
              {total}
            </span>
          )}
        </div>

        {!isRoot && (
          <CategoryColumns group={group} owner={owner} editable={editable} actions={actions} />
        )}

        {editable && (
          <div className="ml-auto flex w-24 shrink-0 items-center justify-end gap-1">
            <Button
              variant="ghost"
              size="icon"
              className="h-7 w-7"
              title="Créer une sous-catégorie"
              aria-label="Créer une sous-catégorie"
              onClick={() => actions.createGroup(group.id)}
            >
              <FolderPlus />
            </Button>
            <GroupColorButton
              color={group.color}
              onChange={(color) => actions.updateGroup(group, { color })}
            />
            <Button
              variant="ghost"
              size="icon"
              className="h-6 w-6"
              aria-label="Supprimer la catégorie"
              onClick={() => actions.deleteGroup(group)}
            >
              <Trash2 />
            </Button>
          </div>
        )}
      </div>

      {open && (
        <div
          className={cn(
            "space-y-2",
            isRoot ? "px-2 pb-2 pt-1" : ["p-2", c.body, !grouped && "rounded-b-xl"],
            "pl-3"
          )}
        >
          {(items.length > 0 || canCreate) && (
            <TreeBranch
              last={children.length === 0}
              extendStem
              connectTop
              stemBottomClass="bottom-[3.75rem]"
              borderClass={c.border}
            >
              <div className={cn("rounded-lg border-l-4 bg-background", c.border, c.edge)}>
                <div className="rounded-lg bg-muted/40">
                  <div className="flex items-center gap-2 border-b px-2 py-1 text-xs font-medium">
                    {showAccountName && (
                      <div className="group/col flex w-40 shrink-0 items-center gap-1 pl-7">
                        <span className="truncate">{ACCOUNT_NAME_COLUMN}</span>
                        {editable && (
                          <>
                            <ColumnTypeMenu
                              value={accountNameType}
                              onChange={(type) => setColumnType(ACCOUNT_NAME_COLUMN, type)}
                            />
                            <button
                              type="button"
                              title="Supprimer la colonne"
                              aria-label={`Supprimer la colonne ${ACCOUNT_NAME_COLUMN}`}
                              onClick={() =>
                                actions.updateGroup(group, {
                                  columns: accountNameColumns(group, false),
                                })
                              }
                              className="shrink-0 text-muted-foreground opacity-0 hover:text-destructive focus-visible:opacity-100 group-hover/col:opacity-100"
                            >
                              <X className="w-3 h-3" />
                            </button>
                          </>
                        )}
                      </div>
                    )}
                    <TagColumnsViewport count={columns.length} scrollKey={group.id}>
                      {columns.map((column, index) => (
                        <ColumnHeaderCell
                          key={column}
                          className="group/col"
                          column={column}
                          width={columnWidths[column]}
                          type={columnTypes[column]}
                          last={index === columns.length - 1}
                          editable={editable}
                          renamable={editable && !DEFAULT_ACCOUNT_COLUMNS.includes(column)}
                          dragType="text/account-column"
                          dragRef={draggedColumn}
                          onRename={(name) => actions.renameColumn(group, column, name)}
                          onTypeChange={(type) => setColumnType(column, type)}
                          onResize={(width) =>
                            setDraftWidths((widths) => ({ ...widths, [column]: width }))
                          }
                          onResizeCommit={(width) =>
                            actions.updateColumnWidth(group, column, width)
                          }
                          onRemove={() =>
                            actions.updateGroup(group, {
                              columns: withNameState(columns.filter((x) => x !== column)),
                            })
                          }
                          onDropColumn={reorderColumn}
                        />
                      ))}
                    </TagColumnsViewport>
                    <div className="flex w-44 shrink-0 justify-end">
                      {editable && (columns.length > 0 || !showAccountName) && (
                        <AddColumnButton onAdd={addColumn} />
                      )}
                    </div>
                  </div>
                  {items.map((account) => (
                    <AccountItem
                      key={account.id}
                      account={account}
                      members={members}
                      editable={editable}
                      branchClass={c.border}
                      scrollKey={group.id}
                      onUpdate={actions.updateAccount}
                      onDelete={actions.deleteAccount}
                      accountNameType={accountNameType}
                      {...columnProps}
                    />
                  ))}
                  {canCreate && (
                    <InlineAccountCreator
                      members={members}
                      scrollKey={group.id}
                      onCreate={(data) => actions.createAccount(group.id, data)}
                      {...columnProps}
                    />
                  )}
                </div>
              </div>
            </TreeBranch>
          )}
          {!editable && items.length === 0 && children.length === 0 && (
            <p className="text-xs text-muted-foreground">Aucun compte.</p>
          )}
          {children.length > 0 && (
            <CategoryColumnsHeader group={group} editable={editable} actions={actions} />
          )}
          {renderChildren?.(group.id)}
        </div>
      )}
    </div>
  );
}
