import { useQuery } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { ymd } from "@/lib/crm";
import readRecruitmentLeads from "@/lib/readRecruitmentLeads";

const LIST_LIMIT = 8;
const DAY_MS = 86400000;

export default function useCrmDashboard(crm) {
  const today = ymd();
  const dueQuery = {
    $and: [
      crm.scope,
      {
        date_prochain_suivi: { $gt: "", $lte: today },
        stage: { $nin: ["Nouveau", "Signé", "Perdu"] },
      },
    ],
  };
  const newQuery = { $and: [crm.scope, { stage: "Nouveau" }] };

  return useQuery({
    queryKey: [...crm.key, "dashboard", today],
    enabled: !!crm.teamId,
    queryFn: async () => {
      const { CrmLead } = base44.entities;
      const read = async (query, sort) =>
        (await readRecruitmentLeads(crm.teamId, crm.accountId, query, { sort, limit: LIST_LIMIT }))
          .items;

      const [dueStats, overdueCount, contactedToday, due, newLeads] = await Promise.all([
        CrmLead.aggregate({ query: dueQuery, min: "date_prochain_suivi" }),
        CrmLead.count({ $and: [dueQuery, { date_prochain_suivi: { $lt: today } }] }),
        CrmLead.count({ ...crm.scope, date_dernier_contact: today }),
        read(dueQuery, "date_prochain_suivi"),
        read(newQuery, "-created_date"),
      ]);

      const stats = dueStats.rows?.[0];
      const oldest = stats?.min_date_prochain_suivi;
      return {
        due,
        newLeads,
        dueCount: stats?.count || 0,
        overdueCount,
        contactedToday,
        maxDaysOverdue: oldest
          ? Math.max(0, Math.round((new Date(today) - new Date(oldest)) / DAY_MS))
          : 0,
      };
    },
  });
}
