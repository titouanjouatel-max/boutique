import { useRef, useState } from "react";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

export default function GroupNameEditor({
  group,
  onSave,
  editable = true,
  className = "",
  prominent = false,
}) {
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState("");
  const [error, setError] = useState("");
  // Bloque l'enregistrement déclenché par le blur qui suit Échap.
  const cancelled = useRef(false);

  const start = () => {
    cancelled.current = false;
    setName(group.name);
    setError("");
    setEditing(true);
  };

  const save = async () => {
    if (cancelled.current) return;
    setEditing(false);
    const next = name.trim();
    if (!next || next === group.name) return;
    try {
      await onSave(group, { name: next });
    } catch {
      setError("Renommage impossible. Réessayez.");
    }
  };

  if (editing) {
    return (
      <Input
        autoFocus
        aria-label="Nom de la catégorie"
        className={cn(prominent ? "h-14 text-4xl md:text-4xl" : "h-7 text-sm")}
        value={name}
        onChange={(event) => setName(event.target.value)}
        onFocus={(event) => event.target.select()}
        onBlur={save}
        onKeyDown={(event) => {
          if (event.key === "Enter") event.currentTarget.blur();
          if (event.key === "Escape") {
            cancelled.current = true;
            setEditing(false);
          }
        }}
      />
    );
  }

  return (
    <>
      <button
        type="button"
        disabled={!editable}
        title={editable ? "Cliquer pour renommer" : group.name}
        onClick={start}
        className={cn(
          "block max-w-full truncate text-left font-semibold disabled:opacity-100",
          prominent ? "text-4xl leading-tight" : "text-sm",
          className
        )}
      >
        {group.name}
      </button>
      {error && (
        <p role="alert" className="text-xs text-destructive">
          {error}
        </p>
      )}
    </>
  );
}
