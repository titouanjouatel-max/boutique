import { Flame, Sparkles } from "lucide-react";
import DashboardCard from "@/components/crm/DashboardCard";
import FollowUpRow from "@/components/crm/FollowUpRow";

const MAX_ROWS = 8;

function LeadList({ leads, emptyText, ...rowProps }) {
  if (leads.length === 0) return <p className="text-sm text-muted-foreground">{emptyText}</p>;
  return (
    <div className="space-y-2">
      {leads.slice(0, MAX_ROWS).map((lead) => (
        <FollowUpRow key={lead.id} lead={lead} {...rowProps} />
      ))}
    </div>
  );
}

export default function TodaySection({
  dueLeads,
  newLeads,
  dueCount,
  newCount,
  onMarkContacted,
  onSelect,
  editable = false,
}) {
  const rowProps = { onMarkContacted, onSelect, editable };

  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <DashboardCard icon={Flame} title={<>Relances à faire ({dueCount})</>}>
        <LeadList
          leads={dueLeads}
          emptyText="Aucune relance due aujourd'hui."
          buttonLabel="Relancé"
          {...rowProps}
        />
      </DashboardCard>
      <DashboardCard icon={Sparkles} title={<>À contacter ({newCount})</>}>
        <LeadList leads={newLeads} emptyText="Aucun nouveau lead à contacter." {...rowProps} />
      </DashboardCard>
    </div>
  );
}
