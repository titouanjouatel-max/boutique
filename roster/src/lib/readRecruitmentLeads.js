import { base44 } from "@/api/base44Client";
import { DEFAULT_RECRUITMENT_ACCOUNT, recruitmentScope } from "@/lib/recruitmentAccounts";

/** Lecture paginée : `options` = `{ sort, limit, cursor }` → `{ items, has_more, next_cursor }`. */
export default async function readRecruitmentLeads(teamId, accountId, query = {}, options = {}) {
  if (!teamId || !accountId) throw new Error("Sélectionnez un compte de recrutement.");

  const page = await base44.entities.CrmLead.filter(
    { $and: [recruitmentScope(teamId, accountId), query] },
    options
  );
  const foreign = page.items.some(
    (lead) =>
      lead.team_id !== teamId ||
      (lead.recruitment_account_id || DEFAULT_RECRUITMENT_ACCOUNT.id) !== accountId
  );
  // Jamais de filtrage silencieux.
  if (foreign) throw new Error("Les leads reçus ne correspondent pas au compte sélectionné.");
  return page;
}
