import { LayoutGrid } from "lucide-react";
import WorkspaceHeader from "@/components/comptes/WorkspaceHeader";

export default function WorkspaceHome({
  workspace,
  boards,
  groups,
  accounts,
  onOpenBoard,
  editable,
  onRename,
  onDelete,
}) {
  if (!workspace) {
    return (
      <p className="text-sm text-muted-foreground">
        Aucun espace de travail. Créez-en un depuis la barre latérale.
      </p>
    );
  }

  const countAccounts = (boardId) => {
    const ids = new Set(groups.filter((g) => g.board_id === boardId).map((g) => g.id));
    return accounts.filter((a) => ids.has(a.group_id)).length;
  };

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <p className="text-sm text-muted-foreground">Espace de travail</p>
        <WorkspaceHeader
          key={workspace.id}
          workspace={workspace}
          editable={editable}
          onRename={onRename}
          onDelete={onDelete}
        />
        <p className="text-sm text-muted-foreground">
          Sélectionnez un tableau pour accéder à ses comptes.
        </p>
      </div>
      {boards.length === 0 ? (
        <p className="text-sm text-muted-foreground">
          Aucun tableau dans cet espace. Utilisez le + à côté de « Tableaux » pour en créer un.
        </p>
      ) : (
        <div className="max-w-3xl border-t">
          {boards.map((board) => {
            const count = countAccounts(board.id);
            return (
              <button
                key={board.id}
                type="button"
                onClick={() => onOpenBoard(board.id)}
                className="flex w-full items-center gap-3 border-b px-2 py-3 text-left hover:bg-muted/50"
              >
                <span className="w-9 h-9 shrink-0 rounded-lg bg-primary/15 text-primary flex items-center justify-center">
                  <LayoutGrid className="w-4 h-4" />
                </span>
                <span className="min-w-0">
                  <span className="block truncate font-medium">{board.name}</span>
                  <span className="block text-xs text-muted-foreground">
                    {count} {count > 1 ? "comptes" : "compte"}
                  </span>
                </span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
