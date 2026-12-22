import { useState } from "react";
import { Plus } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export default function AddRecruitmentAccountDialog({ onCreated }) {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const submit = async (event) => {
    event.preventDefault();
    if (!name.trim() || saving) return;
    setSaving(true);
    setError("");
    try {
      const { data } = await base44.functions.invoke("crmLeadAccess", {
        action: "createAccount",
        name: name.trim(),
      });
      onCreated(data.account);
      setName("");
      setOpen(false);
    } catch (err) {
      setError(err.response?.data?.error || "Impossible de créer le compte.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        setError("");
      }}
    >
      <DialogTrigger asChild>
        <Button variant="outline">
          <Plus />
          Ajouter un compte
        </Button>
      </DialogTrigger>
      <DialogContent className="app-theme sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Nouveau compte de recrutement</DialogTitle>
          <DialogDescription>
            Ce compte aura son propre tableau de bord, son pipeline et ses leads.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={submit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="recruitment-account-name">Nom du compte</Label>
            <Input
              id="recruitment-account-name"
              autoFocus
              required
              maxLength={80}
              placeholder="Compte de recrutement 2"
              value={name}
              onChange={(event) => setName(event.target.value)}
            />
          </div>
          {error && (
            <p role="alert" className="text-sm text-destructive">
              {error}
            </p>
          )}
          <Button type="submit" className="w-full" disabled={!name.trim() || saving}>
            {saving ? "Création…" : "Créer le compte"}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
