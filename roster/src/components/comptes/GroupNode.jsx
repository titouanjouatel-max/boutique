import { useRef, useState } from "react";
import { ChevronDown, ChevronRight, FolderPlus, GripVertical, Trash2, X } from "lucide-react";
import AccountItem from "@/components/comptes/AccountItem";
import AddColumnButton from "@/components/comptes/AddColumnButton";
import CategoryActivityButton from "@/components/comptes/CategoryActivityButton";
import CategoryColumns from "@/components/comptes/CategoryColumns";
import CategoryColumnsHeader from "@/components/comptes/CategoryColumnsHeader";
import ColumnHeaderCell from "@/components/comptes/ColumnHeaderCell";
import ColumnTypeMenu from "@/components/comptes/ColumnTypeMenu";
import GroupColorButton from "@/components/comptes/GroupColorButton";
import GroupNameEditor from "@/components/comptes/GroupNameEditor";
import GroupSelectBox from "@/components/comptes/GroupSelectBox";
import InlineAccountCreator from "@/components/comptes/InlineAccountCreator";
import TagColumnsViewport from "@/components/comptes/TagColumnsViewport";
import TreeBranch from "@/components/comptes/TreeBranch";
import { Button } from "@/components/ui/button";
import useGroupColumns from "@/hooks/use-group-columns";
import { ACCOUNT_NAME_COLUMN } from "@/lib/accountColumns";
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
  selection,
  dragHandleProps,
  renderChildren,
  grouped = false,
  firstSibling = false,
  lastSibling = false,
}) {
  const storageKey = "account-group-open:" + group.id;
  const [open, setOpen] = useState(() => localStorage.getItem(storageKey) !== "false");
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

  const {
    columns,
    showAccountName,
    accountNameType,
    withNameState,
    setColumnType,
    hideAccountName,
    addColumn,
    headerProps,
    accountNameProps,
    cellProps,
  } = useGroupColumns({ group, accounts, actions, editable, defaultWidth: 128 });

  const toggle = () => {
    localStorage.setItem(storageKey, String(!open));
    setOpen(!open);
  };

  const reorderColumn = (source, target) => {
    const next = editable && moveItem(columns, source, target);
    if (next) actions.reorderColumns(group, withNameState(next));
  };

  const activityButton = (
    <CategoryActivityButton
      group={group}
      groups={groups}
      teamId={actions.activity?.teamId}
      actorName={actions.activity?.actorName}
      editable={editable}
    />
  );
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
          {selection && (
            <GroupSelectBox
              group={group}
              groups={groups}
              accounts={accounts}
              selection={selection}
            />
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
            <div className="flex min-w-0 items-center gap-1">
              <div className="min-w-0">
                <GroupNameEditor
                  group={group}
                  onSave={actions.updateGroup}
                  editable={editable}
                  prominent={isRoot}
                  className={isRoot ? c.text : ""}
                />
              </div>
              {isRoot && activityButton}
            </div>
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
          {!isRoot && activityButton}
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
                    {selection && <span className="w-3.5 shrink-0" />}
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
                              onClick={hideAccountName}
                              className="shrink-0 text-muted-foreground opacity-0 hover:text-destructive focus-visible:opacity-100 group-hover/col:opacity-100"
                            >
                              <X className="w-3 h-3" />
                            </button>
                          </>
                        )}
                      </div>
                    )}
                    <TagColumnsViewport count={columns.length} scrollKey={group.id}>
                      {columns.map((column) => (
                        <ColumnHeaderCell
                          key={column}
                          {...headerProps(column)}
                          className="group/col"
                          dragType="text/account-column"
                          dragRef={draggedColumn}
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
                      selection={selection}
                      onColumnDrop={reorderColumn}
                      {...accountNameProps}
                      {...cellProps}
                    />
                  ))}
                  {canCreate && (
                    <InlineAccountCreator
                      members={members}
                      scrollKey={group.id}
                      onCreate={(data) => actions.createAccount(group.id, data)}
                      selection={!!selection}
                      onColumnDrop={reorderColumn}
                      {...cellProps}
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
