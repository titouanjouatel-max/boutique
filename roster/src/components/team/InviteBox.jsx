import { useState } from "react";
import { Copy, UserPlus } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export default function InviteBox() {
  const [link, setLink] = useState("");
  const [copied, setCopied] = useState(false);
  const [loading, setLoading] = useState(false);

  const invite = async () => {
    setLoading(true);
    setCopied(false);
    try {
      const res = await base44.functions.invoke("createTeamInvite", {});
      setLink(res.data?.url || "");
    } catch (error) {
      console.error("Création de l'invitation impossible :", error);
    } finally {
      setLoading(false);
    }
  };

  const copy = async () => {
    await navigator.clipboard.writeText(link);
    setCopied(true);
  };

  return (
    <div className="border rounded-xl p-4 space-y-3">
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="font-medium text-sm">Inviter un membre</p>
          <p className="text-xs text-muted-foreground">
            Génère un lien à usage unique, valable 15 minutes.
          </p>
        </div>
        <Button size="sm" onClick={invite} disabled={loading}>
          <UserPlus className="w-4 h-4" />
          {loading ? "…" : "Inviter"}
        </Button>
      </div>
      {link && (
        <div className="flex items-center gap-2">
          <Input
            readOnly
            value={link}
            className="text-xs"
            aria-label="Lien d'invitation"
            onFocus={(event) => event.target.select()}
          />
          <Button variant="outline" size="icon" className="shrink-0" title="Copier" onClick={copy}>
            <Copy className="w-4 h-4" />
          </Button>
          {copied && <span className="text-xs text-green-600">Copié</span>}
        </div>
      )}
    </div>
  );
}
