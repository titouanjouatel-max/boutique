import { useRef, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Handshake, Loader2, MessageSquare, Percent, Users } from "lucide-react";
import ConversionFunnel from "@/components/crm/ConversionFunnel";
import CoolingLeadsBanner from "@/components/crm/CoolingLeadsBanner";
import DailyTarget from "@/components/crm/DailyTarget";
import KpiCard from "@/components/crm/KpiCard";
import LeadDetailPanel from "@/components/crm/LeadDetailPanel";
import TodaySection from "@/components/crm/TodaySection";
import useCrmDashboard from "@/hooks/use-crm-dashboard";
import { addDays, DEFAULT_FOLLOWUP_DAYS, ymd } from "@/lib/crm";
import readRecruitmentLeads from "@/lib/readRecruitmentLeads";

const REPLIED_STAGES = ["Répondu", "Appel réservé", "En négociation", "Signé"];

export default function DashboardTab({ crm, user, editable = false }) {
  const { isLoading, updateLead, addNote, stageCounts } = crm;
  const dashboard = useCrmDashboard(crm);
  const [selectedId, setSelectedId] = useState(null);
  const followUpsRef = useRef(null);

  const detail = useQuery({
    queryKey: [...crm.key, "detail", selectedId],
    queryFn: async () => {
      const page = await readRecruitmentLeads(
        crm.teamId,
        crm.accountId,
        { id: selectedId },
        { limit: 1 }
      );
      return page.items[0] ?? null;
    },
    enabled: !!selectedId,
  });

  if (crm.error || dashboard.error) {
    return (
      <p role="alert" className="py-8 text-destructive">
        Impossible de charger les leads de ce compte.
      </p>
    );
  }
  if (isLoading || dashboard.isLoading) {
    return (
      <div className="flex items-center justify-center gap-2 py-16 text-sm text-muted-foreground">
        <Loader2 className="w-4 h-4 animate-spin" />
        Chargement…
      </div>
    );
  }

  const {
    due = [],
    newLeads = [],
    dueCount = 0,
    overdueCount = 0,
    contactedToday = 0,
    maxDaysOverdue = 0,
  } = dashboard.data || {};

  const total = Object.values(stageCounts).reduce((sum, count) => sum + count, 0);
  const signed = stageCounts["Signé"] || 0;
  const contacted = total - (stageCounts.Nouveau || 0);
  const replied = REPLIED_STAGES.reduce((sum, stage) => sum + (stageCounts[stage] || 0), 0);
  const replyRate = contacted ? Math.round((replied / contacted) * 100) : 0;

  const markContacted = (lead) => {
    if (!editable) return;
    updateLead.mutate({
      id: lead.id,
      data: {
        stage: lead.stage === "Nouveau" ? "Contacté" : lead.stage,
        date_dernier_contact: ymd(),
        date_prochain_suivi: ymd(addDays(DEFAULT_FOLLOWUP_DAYS)),
      },
    });
    addNote.mutate({ lead_id: lead.id, texte: "Lead contacté", type: "contact" });
  };

  return (
    <div className="space-y-4">
      <CoolingLeadsBanner
        overdueCount={overdueCount}
        maxDaysOverdue={maxDaysOverdue}
        onScrollToFollowUps={() => followUpsRef.current?.scrollIntoView({ behavior: "smooth" })}
      />
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <KpiCard label="Leads totaux" value={total} icon={Users} />
        <KpiCard label="Contactés" value={contacted} icon={MessageSquare} />
        <KpiCard label="Signés" value={signed} icon={Handshake} />
        <KpiCard label="Taux de réponse" value={replyRate} suffix="%" icon={Percent} />
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        <DailyTarget
          relancesToday={contactedToday}
          totalRelancesDue={dueCount}
          userId={user?.id}
          accountId={crm.accountId}
        />
        <ConversionFunnel stageCounts={stageCounts} />
      </div>
      <div ref={followUpsRef}>
        <TodaySection
          dueLeads={due}
          newLeads={newLeads}
          dueCount={dueCount}
          newCount={stageCounts.Nouveau || 0}
          onMarkContacted={markContacted}
          onSelect={(lead) => setSelectedId(lead.id)}
          editable={editable}
        />
      </div>
      <LeadDetailPanel
        lead={detail.data}
        open={!!selectedId}
        onClose={() => setSelectedId(null)}
        updateLead={updateLead}
        addNote={addNote}
        editable={editable}
      />
    </div>
  );
}
