import ManagedLeadsTable from "@/components/leads/ManagedLeadsTable";
import { CRM_ORDER, crmLabel } from "@/lib/crmStatus";

export default function ManagedLeadsByStatus({ leads, ...props }) {
  const sections = CRM_ORDER.map((status) => ({
    status,
    leads: leads.filter((lead) => (lead.crm_status || "a_contacter") === status),
  })).filter((section) => section.leads.length > 0);

  return (
    <div className="space-y-8">
      {sections.map((section) => (
        <section key={section.status} className="space-y-3">
          <h2 className="text-sm font-medium">
            {crmLabel(section.status)} ({section.leads.length})
          </h2>
          <ManagedLeadsTable leads={section.leads} {...props} />
        </section>
      ))}
    </div>
  );
}
