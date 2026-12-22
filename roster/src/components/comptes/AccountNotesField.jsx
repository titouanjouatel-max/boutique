import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Textarea } from "@/components/ui/textarea";
import usePopoverDraft from "@/hooks/use-popover-draft";

export default function AccountNotesField({ value, onCommit, disabled = false }) {
  const { open, onOpenChange, draft, setDraft, error, saving, save } = usePopoverDraft(
    () => value || ""
  );

  return (
    <Popover open={open} onOpenChange={onOpenChange}>
      <PopoverTrigger asChild>
        <button
          type="button"
          title={value || "Notes"}
          aria-label={value ? undefined : "Notes"}
          translate={value ? "no" : undefined}
          className="block h-6 w-full truncate rounded-md border px-1.5 text-left text-xs"
        >
          {value}
        </button>
      </PopoverTrigger>
      <PopoverContent className="app-theme w-80 space-y-3">
        <p className="text-sm font-medium">Notes</p>
        <Textarea
          autoFocus
          aria-label="Notes"
          placeholder="Ajouter une note…"
          className="min-h-32"
          readOnly={disabled}
          disabled={saving}
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
        />
        {error && (
          <p role="alert" className="text-xs text-destructive">
            {error}
          </p>
        )}
        {!disabled && (
          <Button
            size="sm"
            className="w-full"
            disabled={saving}
            onClick={() => save(() => onCommit(draft))}
          >
            {saving ? "Enregistrement…" : "Enregistrer"}
          </Button>
        )}
      </PopoverContent>
    </Popover>
  );
}
