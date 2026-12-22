import { Pencil } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import usePopoverDraft from "@/hooks/use-popover-draft";
import { accountLinkHref, readAccountLink } from "@/lib/accountColumns";

export default function AccountLinkField({ value, onCommit, disabled = false }) {
  const link = readAccountLink(value);
  const href = accountLinkHref(link.url);
  const { open, onOpenChange, draft, setDraft, error, setError, saving, save } = usePopoverDraft(
    () => readAccountLink(value)
  );

  const submit = (event) => {
    event.preventDefault();
    event.stopPropagation();
    const url = draft.url.trim() ? accountLinkHref(draft.url) : "";
    if (url === null) {
      setError("Saisissez un lien HTTP ou HTTPS valide.");
      return;
    }
    save(() => onCommit(url ? JSON.stringify({ url, text: draft.text.trim() }) : ""));
  };

  return (
    <Popover open={open} onOpenChange={onOpenChange}>
      <div className="flex w-full min-w-0 items-center gap-1">
        {href && (
          <a
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            title={link.url}
            translate="no"
            className="min-w-0 flex-1 truncate text-xs text-primary hover:underline"
          >
            {link.text || link.url}
          </a>
        )}
        <PopoverTrigger asChild>
          {href ? (
            <button
              type="button"
              disabled={disabled}
              title="Modifier le lien"
              aria-label="Modifier le lien"
              className="shrink-0 rounded p-0.5 text-muted-foreground hover:text-foreground disabled:opacity-50"
            >
              <Pencil className="w-3 h-3" />
            </button>
          ) : (
            <button
              type="button"
              disabled={disabled}
              title="Modifier le lien"
              aria-label="Modifier le lien"
              translate="no"
              className="h-6 w-full truncate rounded-md border px-1.5 text-left text-xs disabled:opacity-50"
            >
              {link.text}
            </button>
          )}
        </PopoverTrigger>
      </div>
      <PopoverContent className="app-theme w-80">
        <form onSubmit={submit} className="space-y-3">
          <p className="text-sm font-medium">Link</p>
          <div className="space-y-1">
            <Label className="text-xs">
              Écrire ou coller un lien
              <Input
                autoFocus
                placeholder="https://"
                className="mt-1"
                value={draft.url}
                disabled={saving}
                onChange={(event) => setDraft({ ...draft, url: event.target.value })}
              />
            </Label>
          </div>
          <div className="space-y-1">
            <Label className="text-xs">
              Texte à afficher
              <Input
                className="mt-1"
                value={draft.text}
                disabled={saving}
                onChange={(event) => setDraft({ ...draft, text: event.target.value })}
              />
            </Label>
          </div>
          {error && (
            <p role="alert" className="text-xs text-destructive">
              {error}
            </p>
          )}
          <Button type="submit" size="sm" className="w-full" disabled={saving}>
            {saving ? "Enregistrement…" : "Enregistrer"}
          </Button>
        </form>
      </PopoverContent>
    </Popover>
  );
}
