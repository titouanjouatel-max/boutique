import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export default function NewGroupDialog({ open, isChild, onOpenChange, onSubmit }) {
  const [name, setName] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!open) return;
    setName("");
    setError("");
  }, [open]);

  const submit = async () => {
    if (!name.trim() || saving) return;
    setSaving(true);
    setError("");
    try {
      await onSubmit(name.trim());
      onOpenChange(false);
    } catch (err) {
      setError(err.message || "Impossible de créer la catégorie. Réessayez.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        aria-describedby={undefined}
        className="app-theme bg-background text-foreground sm:max-w-sm"
      >
        <DialogHeader>
          <DialogTitle>{isChild ? "Nouvelle sous-catégorie" : "Nouvelle catégorie"}</DialogTitle>
        </DialogHeader>
        <div className="space-y-2">
          <Label htmlFor="new-group-name">Nom</Label>
          <Input
            id="new-group-name"
            autoFocus
            disabled={saving}
            placeholder={isChild ? "ex. TikTok, Instagram" : "ex. iPhone 1"}
            value={name}
            onChange={(event) => setName(event.target.value)}
            onKeyDown={(event) => event.key === "Enter" && submit()}
          />
          {error && (
            <p role="alert" className="text-sm text-destructive">
              {error}
            </p>
          )}
        </div>
        <DialogFooter>
          <Button disabled={!name.trim() || saving} onClick={submit}>
            {saving ? "Création…" : "Créer"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
