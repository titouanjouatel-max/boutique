import { MoreHorizontal, Pencil, Table2, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";

export default function BoardSidebarRow({ board, active, editable, onSelect, onAction }) {
  return (
    <div
      className={cn(
        "flex items-center rounded-md",
        active ? "bg-primary/20 text-primary" : "text-sidebar-foreground hover:bg-sidebar-accent/60"
      )}
    >
      <button
        type="button"
        title={board.name}
        aria-current={active ? "page" : undefined}
        onClick={() => onSelect(board.id)}
        className="flex flex-1 min-w-0 items-center gap-2 px-2 py-1.5 text-left text-sm"
      >
        <Table2 className="w-4 h-4 shrink-0" />
        <span className="truncate">{board.name}</span>
      </button>
      {editable && (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="ghost"
              size="icon"
              className="h-7 w-7 shrink-0"
              aria-label={`Gérer ${board.name}`}
            >
              <MoreHorizontal />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="app-theme">
            <DropdownMenuItem onSelect={() => onAction({ type: "rename", board })}>
              <Pencil />
              Renommer
            </DropdownMenuItem>
            <DropdownMenuItem
              className="text-destructive focus:text-destructive"
              onSelect={() => onAction({ type: "delete", board })}
            >
              <Trash2 />
              Supprimer
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      )}
    </div>
  );
}
