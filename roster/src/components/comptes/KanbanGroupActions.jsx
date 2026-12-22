import { FolderPlus, Trash2 } from "lucide-react";
import GroupColorButton from "@/components/comptes/GroupColorButton";
import { Button } from "@/components/ui/button";

export default function KanbanGroupActions({ group, actions }) {
  return (
    <div className="ml-auto flex shrink-0 items-center">
      <Button
        variant="ghost"
        size="icon"
        className="h-6 w-6"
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
  );
}
