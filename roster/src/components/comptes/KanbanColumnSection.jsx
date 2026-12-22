import { useState } from "react";
import { Draggable, Droppable } from "@hello-pangea/dnd";
import { ChevronDown, ChevronRight, X } from "lucide-react";
import AddColumnButton from "@/components/comptes/AddColumnButton";
import CategoryColumns from "@/components/comptes/CategoryColumns";
import CategoryColumnsHeader from "@/components/comptes/CategoryColumnsHeader";
import ColumnHeaderCell from "@/components/comptes/ColumnHeaderCell";
import ColumnTypeMenu from "@/components/comptes/ColumnTypeMenu";
import GroupNameEditor from "@/components/comptes/GroupNameEditor";
import GroupSelectBox from "@/components/comptes/GroupSelectBox";
import InlineAccountCreator from "@/components/comptes/InlineAccountCreator";
import KanbanCard from "@/components/comptes/KanbanCard";
import KanbanGroupActions from "@/components/comptes/KanbanGroupActions";
import TreeBranch from "@/components/comptes/TreeBranch";
import useGroupColumns from "@/hooks/use-group-columns";
import { ACCOUNT_NAME_COLUMN } from "@/lib/accountColumns";
import { groupColor } from "@/lib/groupColors";
import { sortGroups } from "@/lib/groupOrder";
import { cn } from "@/lib/utils";

export default function KanbanColumnSection({
  group,
  groups,
  accounts,
  actions,
  members = [],
  depth = 0,
  selection,
}) {
  const [open, setOpen] = useState(true);
  const editable = !!selection;
  const c = groupColor(group.color);
  const owner = groups.find((g) => g.id === group.parent_id);
  const children = sortGroups(groups.filter((g) => g.parent_id === group.id));
  const items = accounts.filter((a) => a.group_id === group.id);
  const {
    columns,
    showAccountName,
    accountNameType,
    setColumnType,
    hideAccountName,
    addColumn,
    headerProps,
    accountNameProps,
    cellProps,
  } = useGroupColumns({ group, accounts, actions, editable, defaultWidth: 112 });
  const Chevron = open ? ChevronDown : ChevronRight;

  return (
    <div
      className={cn(depth > 0 && ["border border-l-4 rounded-xl bg-background", c.border, c.edge])}
    >
      {depth > 0 && (
        <div
          className={cn(
            "flex items-center gap-2 px-3",
            open ? "h-11 rounded-t-xl" : "h-14 rounded-xl",
            c.header
          )}
        >
          <div className="flex w-48 min-w-0 items-center gap-1">
            <button
              type="button"
              aria-expanded={open}
              aria-label={open ? "Replier" : "Déplier"}
              onClick={() => setOpen(!open)}
              className="shrink-0 text-muted-foreground hover:text-foreground"
            >
              <Chevron className="h-4 w-4" />
            </button>
            {open && selection && (
              <GroupSelectBox
                group={group}
                groups={groups}
                accounts={accounts}
                selection={selection}
              />
            )}
            <div className="min-w-0 flex-1">
              <GroupNameEditor group={group} onSave={actions.updateGroup} editable={editable} />
            </div>
          </div>
          <div className="no-scrollbar flex min-w-0 overflow-x-auto">
            <CategoryColumns group={group} owner={owner} editable={editable} actions={actions} />
          </div>
          <KanbanGroupActions group={group} actions={actions} />
        </div>
      )}

      {(depth === 0 || open) && (
        <div className={cn("p-1.5 pl-2 space-y-2 rounded-b-xl", c.body)}>
          <Droppable droppableId={group.id}>
            {(droppable, snapshot) => (
              <TreeBranch
                compact
                last
                elbowTop={items.length ? 18 : 14}
                borderClass={c.border}
              >
                <div
                  ref={droppable.innerRef}
                  {...droppable.droppableProps}
                  className={cn(
                    "no-scrollbar overflow-x-auto rounded-lg border bg-background",
                    snapshot.isDraggingOver && "bg-accent/60"
                  )}
                >
                  <div className="min-w-full w-max rounded-lg bg-muted/40">
                    {items.length > 0 && (
                      <div className="flex items-center gap-1 px-2 py-1 border-b text-xs font-medium">
                        {selection && <span className="w-3.5 shrink-0" />}
                        {showAccountName && (
                          <div className="group/col flex w-32 shrink-0 items-center gap-1 pl-6">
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
                                  <X className="h-3 w-3" />
                                </button>
                              </>
                            )}
                          </div>
                        )}
                        {columns.map((column) => (
                          <ColumnHeaderCell
                            key={column}
                            {...headerProps(column)}
                            className="group/col"
                            reorderable={false}
                          />
                        ))}
                        {editable && <AddColumnButton onAdd={addColumn} />}
                      </div>
                    )}
                    {items.map((account, index) => (
                      <Draggable
                        key={account.id}
                        draggableId={account.id}
                        index={index}
                        isDragDisabled={!editable}
                      >
                        {(draggable) => (
                          <div
                            ref={draggable.innerRef}
                            {...draggable.draggableProps}
                            {...draggable.dragHandleProps}
                          >
                            <KanbanCard
                              account={account}
                              members={members}
                              selection={selection}
                              onUpdate={actions.updateAccount}
                              onDelete={actions.deleteAccount}
                              {...accountNameProps}
                              {...cellProps}
                            />
                          </div>
                        )}
                      </Draggable>
                    ))}
                    {droppable.placeholder}
                    <InlineAccountCreator
                      compact
                      members={members}
                      scrollKey={"kanban-" + group.id}
                      selection={!!selection}
                      onCreate={(data) => actions.createAccount(group.id, data)}
                      {...cellProps}
                    />
                  </div>
                </div>
              </TreeBranch>
            )}
          </Droppable>
          {children.length > 0 && (
            <CategoryColumnsHeader group={group} editable={editable} actions={actions} />
          )}
          {children.map((child) => (
            <KanbanColumnSection
              key={child.id}
              group={child}
              groups={groups}
              accounts={accounts}
              actions={actions}
              members={members}
              depth={depth + 1}
              selection={selection}
            />
          ))}
        </div>
      )}
    </div>
  );
}
