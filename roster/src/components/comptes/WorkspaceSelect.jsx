import { useState } from "react";
import { Building2, Check, ChevronDown, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { cn } from "@/lib/utils";

export default function WorkspaceSelect({ workspaces, currentId, onSelect, onCreate, editable }) {
  const [listOpen, setListOpen] = useState(false);
  const [createOpen, setCreateOpen] = useState(false);
  const [name, setName] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const current = workspaces.find((w) => w.id === currentId);

  const create = async () => {
    if (!name.trim() || saving) return;
    setSaving(true);
    setError("");
    try {
      await onCreate(name.trim());
      setName("");
      setCreateOpen(false);
    } catch {
      setError("Impossible de créer l’espace. Réessayez.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="flex items-center gap-2">
      <Popover open={listOpen} onOpenChange={setListOpen}>
        <PopoverTrigger asChild>
          <Button variant="outline" className="flex-1 min-w-0 justify-between">
            <span className="flex items-center gap-2 min-w-0">
              <Building2 />
              <span className="truncate max-w-[160px]">{current?.name || "Espaces"}</span>
            </span>
            <ChevronDown />
          </Button>
        </PopoverTrigger>
        <PopoverContent align="start" className="app-theme w-56 p-1">
          {workspaces.length === 0 && (
            <p className="px-2 py-1.5 text-sm text-muted-foreground">Aucun espace.</p>
          )}
          {workspaces.map((workspace) => (
            <button
              key={workspace.id}
              type="button"
              className="flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left text-sm hover:bg-accent"
              onClick={() => {
                onSelect(workspace.id);
                setListOpen(false);
              }}
            >
              <Check
                className={cn("w-4 h-4 shrink-0", workspace.id !== currentId && "invisible")}
              />
              <span className="truncate">{workspace.name}</span>
            </button>
          ))}
        </PopoverContent>
      </Popover>

      {editable && (
        <Popover open={createOpen} onOpenChange={setCreateOpen}>
          <PopoverTrigger asChild>
            <Button variant="outline" size="icon" className="shrink-0" title="Nouvel espace">
              <Plus />
            </Button>
          </PopoverTrigger>
          <PopoverContent align="end" className="app-theme w-64 space-y-2">
            <Input
              autoFocus
              placeholder="Nom de l'espace"
              value={name}
              onChange={(event) => setName(event.target.value)}
              onKeyDown={(event) => event.key === "Enter" && create()}
            />
            {error && (
              <p role="alert" className="text-xs text-destructive">
                {error}
              </p>
            )}
            <Button
              size="sm"
              className="w-full"
              disabled={!name.trim() || saving}
              onClick={create}
            >
              {saving ? "Création…" : "Créer l'espace"}
            </Button>
          </PopoverContent>
        </Popover>
      )}
    </div>
  );
}
