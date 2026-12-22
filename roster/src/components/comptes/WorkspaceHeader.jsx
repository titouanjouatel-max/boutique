import { useRef, useState } from "react";
import { Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export default function WorkspaceHeader({ workspace, editable, onRename, onDelete }) {
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState("");
  const [error, setError] = useState("");
  const saving = useRef(false);
  const cancelled = useRef(false);

  const start = () => {
    cancelled.current = false;
    setName(workspace.name);
    setError("");
    setEditing(true);
  };

  const save = async () => {
    if (cancelled.current) return;
    const next = name.trim();
    if (!next || next === workspace.name || saving.current) {
      setEditing(false);
      return;
    }
    saving.current = true;
    try {
      await onRename(next);
    } catch {
      setError("Renommage impossible. Réessayez.");
    } finally {
      saving.current = false;
      setEditing(false);
    }
  };

  return (
    <div>
      <div className="flex items-center gap-3">
        <span className="w-9 h-9 shrink-0 rounded-lg bg-primary/15 text-primary flex items-center justify-center font-semibold">
          {(workspace.name?.trim()[0] || "E").toUpperCase()}
        </span>
        {editing ? (
          <Input
            autoFocus
            aria-label="Nom de l'espace"
            className="max-w-sm h-10 text-xl md:text-xl"
            value={name}
            onChange={(event) => setName(event.target.value)}
            onBlur={save}
            onKeyDown={(event) => {
              if (event.key === "Enter") event.currentTarget.blur();
              if (event.key === "Escape") {
                cancelled.current = true;
                setEditing(false);
              }
            }}
          />
        ) : (
          <button
            type="button"
            disabled={!editable}
            onClick={start}
            className="min-w-0 truncate text-left text-3xl font-heading font-semibold"
          >
            {workspace.name}
          </button>
        )}
        {editable && (
          <Button
            variant="ghost"
            size="icon"
            title="Supprimer l’espace"
            className="shrink-0 hover:text-destructive"
            onClick={onDelete}
          >
            <Trash2 />
          </Button>
        )}
      </div>
      {error && (
        <p role="alert" className="mt-1 text-xs text-destructive">
          {error}
        </p>
      )}
    </div>
  );
}
