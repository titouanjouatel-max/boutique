import { useCallback, useEffect, useRef, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, Download, RefreshCw } from "lucide-react";
import { base44 } from "@/api/base44Client";
import CampaignEta from "@/components/recrutement/CampaignEta";
import LeadsTable from "@/components/recrutement/LeadsTable";
import StageBadge from "@/components/recrutement/StageBadge";
import { Button } from "@/components/ui/button";
import { exportLeadsCsv } from "@/lib/exportLeadsCsv";
import { cn } from "@/lib/utils";

const RUNNING_STAGES = ["following", "enrich", "posts", "adult"];
const POLL_MS = 4000;

const errorOf = (err) => err.response?.data?.error || err.message;

function CampaignView({ id }) {
  const [campaign, setCampaign] = useState(null);
  const [leads, setLeads] = useState([]);
  const [loadError, setLoadError] = useState("");
  const [busy, setBusy] = useState(false);
  const polling = useRef(false);
  // Leads marqués gérés ici : un chargement déjà en route ne doit pas les faire réapparaître.
  const managedIds = useRef(new Set());

  /** `error` : erreur de l'appel précédent, affichée par-dessus celle de la campagne. */
  const load = useCallback(
    async (error) => {
      const [nextCampaign, nextLeads] = await Promise.all([
        base44.entities.Campaign.get(id),
        base44.entities.Lead.filter({ campaign_id: id }, "-score", 500),
      ]);
      setCampaign(error ? { ...nextCampaign, error_message: error } : nextCampaign);
      setLeads(
        nextLeads.map((l) => (managedIds.current.has(l.id) ? { ...l, managed: true } : l))
      );
    },
    [id]
  );

  const invoke = useCallback(
    async (name) => {
      try {
        const res = await base44.functions.invoke(name, { campaign_id: id });
        return res.data?.error;
      } catch (err) {
        return errorOf(err);
      }
    },
    [id]
  );

  const poll = useCallback(async () => {
    if (polling.current) return;
    polling.current = true;
    try {
      await load(await invoke("pollCampaign"));
    } catch (err) {
      console.error("Rafraîchissement impossible :", err);
    } finally {
      polling.current = false;
    }
  }, [invoke, load]);

  useEffect(() => {
    load().catch((err) => setLoadError(errorOf(err)));
  }, [load]);

  const running = RUNNING_STAGES.includes(campaign?.stage);
  useEffect(() => {
    if (!running) return undefined;
    const timer = setInterval(poll, POLL_MS);
    return () => clearInterval(timer);
  }, [running, poll]);

  const restart = async () => {
    setBusy(true);
    try {
      if (running) await poll();
      else await load(await invoke("startCampaign"));
    } catch (err) {
      setCampaign((c) => ({ ...c, error_message: errorOf(err) }));
    } finally {
      setBusy(false);
    }
  };

  const addLead = async (lead) => {
    const setManaged = (managed) =>
      setLeads((list) => list.map((l) => (l.id === lead.id ? { ...l, managed } : l)));
    managedIds.current.add(lead.id);
    setManaged(true);
    try {
      await base44.entities.Lead.update(lead.id, { managed: true, crm_status: "a_contacter" });
    } catch (err) {
      managedIds.current.delete(lead.id);
      setManaged(false);
      setCampaign((c) => ({ ...c, error_message: errorOf(err) }));
    }
  };

  if (!campaign) {
    return loadError ? (
      <div className="p-6 text-sm text-destructive">{loadError}</div>
    ) : (
      <div className="p-6">Chargement…</div>
    );
  }

  const shown = leads.filter((l) => !l.managed && l.status === "kept");
  const managedCount = leads.filter((l) => l.managed).length;

  return (
    <div className="p-6 max-w-6xl mx-auto space-y-4">
      <Link
        to="/app/recrutement"
        className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="w-4 h-4" />
        Campagnes
      </Link>

      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <h1 className="text-2xl font-heading font-semibold">{campaign.name}</h1>
          <p className="text-xs text-muted-foreground">
            <span>
              {campaign.source_type === "followers" ? "Abonnés de" : "Abonnements de"}
            </span>{" "}
            {(campaign.source_handles || []).map((h) => `@${h}`).join(", ")}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <StageBadge stage={campaign.stage} />
          <CampaignEta campaign={campaign} />
          <Button
            variant="outline"
            size="sm"
            disabled={!shown.length}
            onClick={() => exportLeadsCsv(shown, campaign.name)}
          >
            <Download />
            CSV
          </Button>
          <Button
            variant="outline"
            size="sm"
            title={running ? "Rafraîchir" : "Relancer la campagne"}
            disabled={busy}
            onClick={restart}
          >
            <RefreshCw className={cn(busy && "animate-spin")} />
          </Button>
        </div>
      </div>

      {campaign.error_message && (
        <p role="alert" className="text-sm text-destructive">
          {campaign.error_message}
        </p>
      )}

      <p className="text-sm font-medium">
        <span>Retenus ({shown.length})</span>
        <span className="text-muted-foreground"> · {managedCount} déjà gérés</span>
      </p>

      {shown.length ? (
        <LeadsTable leads={shown} onAddLead={addLead} />
      ) : (
        <p className="text-sm text-muted-foreground">
          {running ? "Scraping en cours…" : "Aucun lead dans cette vue."}
        </p>
      )}
    </div>
  );
}

export default function CampaignDetail() {
  const { id } = useParams();
  // Une clé par campagne : rien ne fuit d'une campagne à l'autre.
  return <CampaignView key={id} id={id} />;
}
