import { useState } from "react";
import { ChevronLeft, ChevronRight, Plus } from "lucide-react";
import BoardDialog from "@/components/comptes/BoardDialog";
import BoardSidebarRow from "@/components/comptes/BoardSidebarRow";
import WorkspaceSelect from "@/components/comptes/WorkspaceSelect";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export default function WorkspaceSidebar({
  workspaces,
  currentId,
  onSelect,
  onCreate,
  editable,
  loading,
  boards,
  activeBoardId,
  onSelectBoard,
  onManageBoard,
}) {
  const [action, setAction] = useState(null);
  const [collapsed, setCollapsed] = useState(false);
  const toggleLabel = collapsed ? "Déplier le menu des espaces" : "Replier le menu des espaces";

  return (
    <aside
      aria-label="Espaces et tableaux"
      className={cn(
        "bg-sidebar p-4 space-y-5 w-full shrink-0 border-b md:border-b-0 md:border-r",
        collapsed ? "md:w-12 md:p-2" : "md:w-64"
      )}
    >
      <div className="flex items-center justify-between">
        <h2 className={cn("text-sm text-muted-foreground", collapsed && "md:hidden")}>
          Espace de travail
        </h2>
        <Button
          variant="ghost"
          size="icon"
          className="h-7 w-7 hidden md:inline-flex"
          title={toggleLabel}
          aria-label={toggleLabel}
          aria-expanded={!collapsed}
          aria-controls="workspace-sidebar-content"
          onClick={() => setCollapsed((value) => !value)}
        >
          {collapsed ? <ChevronRight /> : <ChevronLeft />}
        </Button>
      </div>

      <div id="workspace-sidebar-content" className={cn("space-y-5", collapsed && "md:hidden")}>
        <WorkspaceSelect
          workspaces={workspaces}
          currentId={currentId}
          onSelect={onSelect}
          onCreate={onCreate}
          editable={editable && !loading}
        />
        <div className="space-y-2">
          <div className="flex items-center justify-between min-h-7">
            <h3 className="text-xs text-muted-foreground">Tableaux</h3>
            {editable && (
              <Button
                variant="ghost"
                size="icon"
                className="h-7 w-7"
                title="Nouveau tableau"
                aria-label="Nouveau tableau"
                disabled={loading || !currentId}
                onClick={() => setAction({ type: "create" })}
              >
                <Plus />
              </Button>
            )}
          </div>
          {loading ? (
            <p className="text-xs text-muted-foreground">Chargement…</p>
          ) : (
            <nav aria-label="Tableaux de l’espace" className="space-y-1">
              {boards.map((board) => (
                <BoardSidebarRow
                  key={board.id}
                  board={board}
                  active={board.id === activeBoardId}
                  editable={editable}
                  onSelect={onSelectBoard}
                  onAction={setAction}
                />
              ))}
              {boards.length === 0 && (
                <p className="text-xs text-muted-foreground">Aucun tableau dans cet espace.</p>
              )}
            </nav>
          )}
        </div>
      </div>

      <BoardDialog action={action} onClose={() => setAction(null)} onSubmit={onManageBoard} />
    </aside>
  );
}
