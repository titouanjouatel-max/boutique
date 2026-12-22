import { Draggable, Droppable } from "@hello-pangea/dnd";
import { Plus } from "lucide-react";
import GroupNode from "@/components/comptes/GroupNode";
import { sortGroups } from "@/lib/groupOrder";
import { cn } from "@/lib/utils";

export default function SortableGroupList({
  parentId = null,
  groups,
  accounts,
  actions,
  members,
  editable,
  selection,
  sortable = true,
}) {
  const items = sortGroups(groups.filter((g) => (g.parent_id || null) === parentId));
  const grouped = !!parentId;
  const parent = grouped ? groups.find((g) => g.id === parentId) : null;
  if (grouped && items.length === 0 && parent?.parent_id) return null;

  const shared = { groups, accounts, actions, members, editable, selection };
  const droppableId = "groups:" + (parentId || "root");

  return (
    <Droppable droppableId={droppableId} type={droppableId}>
      {(droppable) => (
        <div
          ref={droppable.innerRef}
          {...droppable.droppableProps}
          className={grouped ? "overflow-hidden rounded-xl bg-background" : "space-y-2"}
        >
          {grouped && items.length === 0 && editable && (
            <button
              type="button"
              onClick={() => actions.createGroup(parentId)}
              className="flex h-14 w-full items-center gap-3 px-3 text-sm text-muted-foreground hover:text-foreground"
            >
              <span className="flex h-6 w-6 items-center justify-center rounded border border-dashed">
                <Plus className="w-3.5 h-3.5" />
              </span>
              Créer une catégorie
            </button>
          )}
          {items.map((group, index) => (
            <Draggable
              key={group.id}
              draggableId={group.id}
              index={index}
              isDragDisabled={!editable || !sortable}
            >
              {(draggable, snapshot) => (
                <div
                  ref={draggable.innerRef}
                  {...draggable.draggableProps}
                  className={cn(snapshot.isDragging && "opacity-90")}
                >
                  <GroupNode
                    {...shared}
                    group={group}
                    grouped={grouped}
                    firstSibling={index === 0}
                    lastSibling={index === items.length - 1}
                    dragHandleProps={sortable ? draggable.dragHandleProps : undefined}
                    renderChildren={(id) => (
                      <SortableGroupList {...shared} parentId={id} sortable={sortable} />
                    )}
                  />
                </div>
              )}
            </Draggable>
          ))}
          {droppable.placeholder}
        </div>
      )}
    </Droppable>
  );
}
