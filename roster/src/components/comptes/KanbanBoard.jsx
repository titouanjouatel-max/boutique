import { useState } from "react";
import { DragDropContext } from "@hello-pangea/dnd";
import { ChevronDown, ChevronRight } from "lucide-react";
import GroupNameEditor from "@/components/comptes/GroupNameEditor";
import GroupSelectBox from "@/components/comptes/GroupSelectBox";
import KanbanColumnSection from "@/components/comptes/KanbanColumnSection";
import KanbanGroupActions from "@/components/comptes/KanbanGroupActions";
import { groupColor } from "@/lib/groupColors";
import { sortGroups } from "@/lib/groupOrder";
import { cn } from "@/lib/utils";

function Column({ group, groups, accounts, actions, members, selection }) {
  const [open, setOpen] = useState(true);
  const c = groupColor(group.color);
  const Chevron = open ? ChevronDown : ChevronRight;

  return (
    <div
      className={cn("flex-1 basis-80 min-w-[280px] max-w-[560px] rounded-xl border", c.border)}
    >
      <div className={cn("flex items-center gap-2 px-2 py-1 rounded-t-xl", c.header)}>
        <button
          type="button"
          aria-expanded={open}
          aria-label={open ? "Replier" : "Déplier"}
          onClick={() => setOpen(!open)}
          className="shrink-0 text-muted-foreground hover:text-foreground"
        >
          <Chevron className="h-4 w-4" />
        </button>
        {selection && (
          <GroupSelectBox
            group={group}
            groups={groups}
            accounts={accounts}
            selection={selection}
          />
        )}
        <div className="min-w-0 flex-1">
          <GroupNameEditor
            group={group}
            onSave={actions.updateGroup}
            editable={!!selection}
            className={c.text}
          />
        </div>
        <KanbanGroupActions group={group} actions={actions} />
      </div>
      {open && (
        <KanbanColumnSection
          group={group}
          groups={groups}
          accounts={accounts}
          actions={actions}
          members={members}
          selection={selection}
        />
      )}
    </div>
  );
}

export default function KanbanBoard({ groups, accounts, actions, members = [], selection }) {
  const handleDragEnd = ({ source, destination, draggableId }) => {
    if (!destination || destination.droppableId === source.droppableId) return;
    const account = accounts.find((a) => a.id === draggableId);
    if (!account) return;
    actions.updateAccount(account, { group_id: destination.droppableId }).catch(() => {});
  };

  return (
    <DragDropContext onDragEnd={handleDragEnd}>
      <div className="flex flex-wrap gap-4 overflow-x-auto pb-4 items-start">
        {sortGroups(groups.filter((g) => !g.parent_id)).map((group) => (
          <Column
            key={group.id}
            group={group}
            groups={groups}
            accounts={accounts}
            actions={actions}
            members={members}
            selection={selection}
          />
        ))}
      </div>
    </DragDropContext>
  );
}
