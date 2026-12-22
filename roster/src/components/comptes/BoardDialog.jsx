import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";

const TITLES = {
  delete: "Supprimer le tableau ?",
  rename: "Renommer le tableau",
  create: "Nouveau tableau",
};

export default function BoardDialog({ action, onClose, onSubmit }) {
  const [name, setName] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  // Garde le contenu affiché pendant l'animation de fermeture.
  const last = useRef(action);
  if (action) last.current = action;
  const shown = action || last.current;
  const isDelete = shown?.type === "delete";

  useEffect(() => {
    if (!action) return;
    setName(action.board?.name || "");
    setError("");
  }, [action]);

  const submit = async (event) => {
    event.preventDefault();
    if (saving) return;
    setSaving(true);
    setError("");
    try {
      await onSubmit(action, name.trim());
      onClose();
    } catch {
      setError("L’opération a échoué. Réessayez.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open={!!action} onOpenChange={(open) => !open && !saving && onClose()}>
      <DialogContent
        className="app-theme bg-background text-foreground sm:max-w-sm"
        {...(isDelete ? {} : { "aria-describedby": undefined })}
      >
        <form onSubmit={submit} className="space-y-4">
          <DialogHeader>
            <DialogTitle>{TITLES[shown?.type]}</DialogTitle>
            {isDelete && (
              <DialogDescription>
                « {shown.board.name} », ses catégories, sous-catégories et comptes seront
                définitivement supprimés.
              </DialogDescription>
            )}
          </DialogHeader>
          {!isDelete && (
            <Input
              autoFocus
              required
              aria-label="Nom du tableau"
              placeholder="Nom du tableau"
              value={name}
              onChange={(event) => setName(event.target.value)}
            />
          )}
          {error && (
            <p role="alert" className="text-sm text-destructive">
              {error}
            </p>
          )}
          <DialogFooter className="gap-2 sm:space-x-0">
            <Button type="button" variant="outline" disabled={saving} onClick={onClose}>
              Annuler
            </Button>
            <Button
              type="submit"
              variant={isDelete ? "destructive" : "default"}
              disabled={saving || (!isDelete && !name.trim())}
            >
              {saving ? "En cours…" : isDelete ? "Supprimer" : "Enregistrer"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
