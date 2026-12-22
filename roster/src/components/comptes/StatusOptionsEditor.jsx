import { useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import StatusColorPicker from "@/components/comptes/StatusColorPicker";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { tagClass } from "@/lib/tags";
import { cn } from "@/lib/utils";

export default function StatusOptionsEditor({ options, onSave, onCancel }) {
  const [draft, setDraft] = useState(() => options.map((o) => ({ ...o })));
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const patch = (id, data) => {
    setError("");
    setDraft((list) => list.map((o) => (o.id === id ? { ...o, ...data } : o)));
  };

  const save = async () => {
    const next = draft.map((o) => ({ ...o, label: o.label.trim() }));
    const labels = next.map((o) => o.label.toLocaleLowerCase());
    if (labels.some((label) => !label) || new Set(labels).size !== labels.length) {
      setError("Chaque statut doit avoir un nom unique et non vide.");
      return;
    }
    setSaving(true);
    setError("");
    try {
      await onSave(next);
    } catch {
      setError("Enregistrement impossible.");
      setSaving(false);
    }
  };

  return (
    <div className="space-y-3">
      <div>
        <p className="text-sm font-medium">Modifier les statuts</p>
        <p className="text-xs text-muted-foreground">
          Options partagées pour cette colonne dans tous les espaces de travail de l’équipe.
        </p>
      </div>
      <fieldset disabled={saving} className="max-h-64 space-y-2 overflow-y-auto p-0.5">
        {draft.map((option) => (
          <div key={option.id} className="flex items-center gap-2">
            <Input
              aria-label="Nom du statut"
              translate="no"
              className={cn("h-8 text-xs md:text-xs", tagClass(option.color))}
              value={option.label}
              onChange={(event) => patch(option.id, { label: event.target.value })}
            />
            <StatusColorPicker
              value={option.color}
              onChange={(color) => patch(option.id, { color })}
            />
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="h-8 w-8 shrink-0"
              title="Supprimer"
              aria-label="Supprimer"
              onClick={() => {
                setError("");
                setDraft((list) => list.filter((o) => o.id !== option.id));
              }}
            >
              <Trash2 />
            </Button>
          </div>
        ))}
      </fieldset>
      <Button
        type="button"
        variant="ghost"
        size="sm"
        disabled={saving}
        onClick={() =>
          setDraft((list) => [...list, { id: crypto.randomUUID(), label: "", color: "slate" }])
        }
      >
        <Plus />
        Ajouter un statut
      </Button>
      {error && (
        <p role="alert" className="text-xs text-destructive">
          {error}
        </p>
      )}
      <div className="flex justify-end gap-2">
        <Button type="button" variant="ghost" size="sm" disabled={saving} onClick={onCancel}>
          Annuler
        </Button>
        <Button type="button" size="sm" disabled={saving} onClick={save}>
          {saving ? "Enregistrement…" : "Enregistrer"}
        </Button>
      </div>
    </div>
  );
}
