import { useRef, useState } from "react";
import { Input } from "@/components/ui/input";

export default function ColumnNameEditor({ name, editable, onRename }) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState("");
  const [error, setError] = useState("");
  const cancelled = useRef(false);
  const saving = useRef(false);

  if (!editable) {
    return (
      <span title={name} className="min-w-0 truncate">
        {name}
      </span>
    );
  }

  const start = () => {
    cancelled.current = false;
    setDraft(name);
    setError("");
    setEditing(true);
  };

  const save = async () => {
    if (cancelled.current || saving.current) return;
    const next = draft.trim();
    if (!next) {
      setError("Le nom ne peut pas être vide.");
      return;
    }
    if (next === name) {
      setEditing(false);
      return;
    }
    saving.current = true;
    try {
      await onRename(next);
      setEditing(false);
    } catch (err) {
      setError(err.message || "Renommage impossible. Réessayez.");
    } finally {
      saving.current = false;
    }
  };

  if (!editing) {
    return (
      <button
        type="button"
        title="Cliquer pour renommer la colonne"
        onClick={start}
        className="min-w-0 truncate"
      >
        {name}
      </button>
    );
  }

  return (
    <EditorInput
      value={draft}
      error={error}
      onChange={(value) => {
        setDraft(value);
        setError("");
      }}
      onSave={save}
      onCancel={() => {
        cancelled.current = true;
        setEditing(false);
      }}
    />
  );
}

function EditorInput({ value, error, onChange, onSave, onCancel }) {
  const ref = useRef(null);
  const rect = error ? ref.current?.getBoundingClientRect() : null;

  return (
    <span className="relative min-w-0 flex-1">
      <Input
        ref={ref}
        autoFocus
        aria-label="Nom de la colonne"
        aria-invalid={!!error}
        className="h-6 px-1 text-xs md:text-xs"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        onFocus={(event) => event.target.select()}
        onBlur={onSave}
        onKeyDown={(event) => {
          if (event.key === "Enter") onSave();
          if (event.key === "Escape") onCancel();
        }}
      />
      {/* `fixed` : la zone des colonnes masque ce qui dépasse. */}
      {rect && (
        <span
          role="alert"
          className="fixed z-50 max-w-56 rounded-md border bg-popover px-2 py-1 text-left text-xs font-normal text-destructive shadow-md"
          style={{ left: rect.left, top: rect.bottom + 4 }}
        >
          {error}
        </span>
      )}
    </span>
  );
}
