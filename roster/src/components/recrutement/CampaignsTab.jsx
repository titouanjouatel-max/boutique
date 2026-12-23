import { useCallback, useEffect, useState } from "react";
import { base44 } from "@/api/base44Client";
import ConfirmDeleteDialog from "@/components/comptes/ConfirmDeleteDialog";
import CampaignCard from "@/components/recrutement/CampaignCard";
import NewCampaignDialog from "@/components/recrutement/NewCampaignDialog";
import { canRunCampaigns } from "@/lib/team";

export default function CampaignsTab({ user }) {
  const allowed = canRunCampaigns(user);
  const [campaigns, setCampaigns] = useState(null);
  const [error, setError] = useState("");
  // La campagne reste affichée dans le dialog pendant son animation de fermeture.
  const [confirm, setConfirm] = useState({ open: false, campaign: null });

  const load = useCallback(async () => {
    try {
      setCampaigns(await base44.entities.Campaign.list("-created_date", 50));
      setError("");
    } catch (err) {
      setError(err.message);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const remove = async () => {
    const { id } = confirm.campaign;
    setCampaigns((list) => list.filter((c) => c.id !== id));
    await Promise.allSettled([
      base44.entities.Lead.deleteMany({ campaign_id: id }),
      base44.entities.LeadPost.deleteMany({ campaign_id: id }),
    ]);
    try {
      await base44.entities.Campaign.delete(id);
    } catch (err) {
      await load();
      setError(err.message);
    }
  };

  return (
    <div className="space-y-4">
      {allowed && (
        <div className="flex justify-end">
          <NewCampaignDialog onCreated={load} />
        </div>
      )}
      {error && (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      )}
      {!campaigns ? (
        !error && <p className="text-sm text-muted-foreground">Chargement…</p>
      ) : campaigns.length === 0 ? (
        <p className="text-sm text-muted-foreground">
          {allowed
            ? "Aucune campagne. Créez-en une à partir d'un ou plusieurs comptes Instagram sources."
            : "Vous n'avez pas le droit de lancer des campagnes."}
        </p>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2">
          {campaigns.map((campaign) => (
            <CampaignCard
              key={campaign.id}
              campaign={campaign}
              onDelete={(target) => setConfirm({ open: true, campaign: target })}
            />
          ))}
        </div>
      )}
      <ConfirmDeleteDialog
        open={confirm.open}
        onOpenChange={(open) => setConfirm((state) => ({ ...state, open }))}
        label={confirm.campaign?.name}
        description="et tous ses leads seront supprimés."
        onConfirm={remove}
      />
    </div>
  );
}
