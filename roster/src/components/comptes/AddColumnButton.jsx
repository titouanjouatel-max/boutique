import { useState } from "react";
import { Link, ListChecks, Plus, Type } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";

const TYPES = [
  { id: "text", label: "Texte", icon: Type },
  { id: "link", label: "Lien", icon: Link },
  { id: "status", label: "Statut", icon: ListChecks },
];

export default function AddColumnButton({ onAdd }) {
  const [open, setOpen] = useState(false);
  const [type, setType] = useState(null);
  const [name, setName] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const selected = TYPES.find((t) => t.id === type);

  const handleOpenChange = (next) => {
    if (saving) return;
    setOpen(next);
    if (!next) {
      setType(null);
      setError("");
    }
  };

  const submit = async () => {
    if (!name.trim() || saving) return;
    setSaving(true);
    setError("");
    try {
      await onAdd(name.trim(), type);
      setName("");
      setType(null);
      setOpen(false);
    } catch (err) {
      setError(err.message || "Impossible d’ajouter la colonne. Réessayez.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <Popover open={open} onOpenChange={handleOpenChange}>
      <PopoverTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className="h-6 w-6 shrink-0"
          title="Ajouter une colonne"
          aria-label="Ajouter une colonne"
        >
          <Plus />
        </Button>
      </PopoverTrigger>
      <PopoverContent align="end" className="app-theme w-64">
        {!selected ? (
          <div className="space-y-1">
            <p className="mb-2 text-sm font-medium">Type de colonne</p>
            {TYPES.map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                type="button"
                onClick={() => setType(id)}
                className="flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left text-sm hover:bg-accent"
              >
                <Icon className="w-4 h-4" />
                {label}
              </button>
            ))}
          </div>
        ) : (
          <div className="space-y-3">
            <p className="text-sm font-medium">
              Nouvelle colonne {selected.label.toLowerCase()}
            </p>
            <Input
              autoFocus
              placeholder="Nom de la colonne"
              value={name}
              disabled={saving}
              onChange={(event) => {
                setName(event.target.value);
                setError("");
              }}
              onKeyDown={(event) => {
                if (event.key !== "Enter") return;
                event.preventDefault();
                event.stopPropagation();
                submit();
              }}
            />
            {error && (
              <p role="alert" className="text-xs text-destructive">
                {error}
              </p>
            )}
            <p className="text-xs text-muted-foreground">
              {type === "status"
                ? "Vous pourrez configurer ses statuts depuis une cellule."
                : "Le type détermine l’éditeur utilisé dans chaque cellule."}
            </p>
            <div className="flex justify-end gap-2">
              <Button
                variant="outline"
                size="sm"
                disabled={saving}
                onClick={() => {
                  setType(null);
                  setError("");
                }}
              >
                Retour
              </Button>
              <Button size="sm" disabled={!name.trim() || saving} onClick={submit}>
                {saving ? "Ajout…" : "Ajouter"}
              </Button>
            </div>
          </div>
        )}
      </PopoverContent>
    </Popover>
  );
}
