import { useState } from "react";
import { Check, Pencil } from "lucide-react";
import StatusOptionsEditor from "@/components/comptes/StatusOptionsEditor";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { DEFAULT_STATUS_OPTIONS } from "@/lib/accountColumns";
import { formatTag, parseTag, tagClass } from "@/lib/tags";
import { cn } from "@/lib/utils";

export default function AccountStatusField({
  value,
  onCommit,
  options = DEFAULT_STATUS_OPTIONS,
  onSaveOptions,
  disabled = false,
}) {
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState(false);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const { label, color } = parseTag(value || "");

  const handleOpenChange = (next) => {
    if (saving) return;
    setEditing(false);
    setError("");
    setOpen(next);
  };

  const choose = async (next) => {
    if (saving) return;
    setSaving(true);
    setError("");
    try {
      await onCommit(next);
      setOpen(false);
    } catch {
      setError("Enregistrement impossible.");
    } finally {
      setSaving(false);
    }
  };

  const saveOptions = async (next) => {
    setSaving(true);
    try {
      await onSaveOptions(next);
      setEditing(false);
    } finally {
      setSaving(false);
    }
  };

  return (
    <Popover open={open} onOpenChange={handleOpenChange}>
      <PopoverTrigger asChild>
        <button
          type="button"
          disabled={disabled}
          title={label || "Status"}
          aria-label={label ? undefined : "Status"}
          translate="no"
          className={cn(
            "block h-6 w-full truncate rounded-md border px-1.5 text-center text-xs",
            label ? tagClass(color) : "text-muted-foreground"
          )}
        >
          {label}
        </button>
      </PopoverTrigger>
      <PopoverContent className="app-theme w-80 rounded-xl p-3">
        {editing ? (
          <StatusOptionsEditor
            options={options}
            onSave={saveOptions}
            onCancel={() => setEditing(false)}
          />
        ) : (
          <div className="space-y-2">
            {options.length === 0 && (
              <p className="text-sm text-muted-foreground">Aucun statut disponible.</p>
            )}
            <div className="grid max-h-72 grid-cols-2 gap-2 overflow-y-auto">
              {options.map((option) => (
                <button
                  key={option.id}
                  type="button"
                  disabled={saving}
                  translate="no"
                  onClick={() => choose(formatTag(option.label, option.color))}
                  className={cn(
                    "flex min-h-9 items-center justify-center gap-1 rounded-md border px-2 text-xs font-medium",
                    tagClass(option.color)
                  )}
                >
                  {option.label === label && <Check className="h-3 w-3 shrink-0" />}
                  <span className="min-w-0 break-words">{option.label}</span>
                </button>
              ))}
            </div>
            <Button variant="ghost" size="sm" disabled={saving} onClick={() => choose("")}>
              Sans statut
            </Button>
            {saving && <p className="text-xs text-muted-foreground">Enregistrement…</p>}
            {error && (
              <p role="alert" className="text-xs text-destructive">
                {error}
              </p>
            )}
            {onSaveOptions && (
              <Button
                variant="ghost"
                size="sm"
                disabled={saving}
                className="w-full rounded-none border-t"
                onClick={() => setEditing(true)}
              >
                <Pencil />
                Modifier les statuts
              </Button>
            )}
          </div>
        )}
      </PopoverContent>
    </Popover>
  );
}
