import { useEffect, useState } from "react";
import { useOutletContext } from "react-router-dom";
import { base44 } from "@/api/base44Client";
import LanguageCard from "@/components/app/LanguageCard";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export default function MonCompte() {
  const { user } = useOutletContext() || {};
  const [nickname, setNickname] = useState("");
  const [saved, setSaved] = useState(false);
  const [resetSent, setResetSent] = useState(false);

  useEffect(() => {
    setNickname(user?.nickname || "");
  }, [user]);

  const save = async () => {
    await base44.auth.updateMe({ nickname: nickname.trim() });
    setSaved(true);
  };

  const resetPassword = async () => {
    await base44.auth.resetPasswordRequest(user.email);
    setResetSent(true);
  };

  return (
    <div className="p-6 max-w-xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-heading font-semibold mb-1">Mon compte</h1>
        <p className="text-sm text-muted-foreground">
          Votre pseudo est le nom affiché partout dans l&apos;agence (responsables, équipe…).
        </p>
      </div>

      <div className="border rounded-xl p-4 space-y-4">
        <div className="space-y-2">
          <Label htmlFor="nickname">Pseudo</Label>
          <Input
            id="nickname"
            placeholder="Ex : Julien"
            value={nickname}
            onChange={(event) => {
              setNickname(event.target.value);
              setSaved(false);
            }}
          />
        </div>
        <div className="flex items-center gap-3">
          <Button onClick={save}>Enregistrer</Button>
          {saved && <span className="text-xs text-green-600">Enregistré</span>}
        </div>
      </div>

      <div className="border rounded-xl p-4 space-y-3">
        <div className="space-y-2">
          <Label htmlFor="email">Email</Label>
          <Input id="email" readOnly value={user?.email || ""} />
          <p className="text-xs text-muted-foreground">
            L&apos;adresse email est liée à votre connexion et ne peut pas être modifiée ici.
          </p>
        </div>
        <div className="flex items-center gap-3 pt-2 border-t">
          <Button variant="outline" disabled={!user?.email} onClick={resetPassword}>
            Réinitialiser le mot de passe
          </Button>
          {resetSent && <span className="text-xs text-green-600">Email envoyé</span>}
        </div>
      </div>

      <LanguageCard user={user} />
    </div>
  );
}
