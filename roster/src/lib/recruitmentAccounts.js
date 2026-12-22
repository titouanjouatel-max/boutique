// Compte virtuel, jamais enregistré : regroupe les leads sans compte.
export const DEFAULT_RECRUITMENT_ACCOUNT = { id: "default", name: "Compte de recrutement 1" };

function accountScope(accountId) {
  if (accountId !== DEFAULT_RECRUITMENT_ACCOUNT.id) return { recruitment_account_id: accountId };
  return {
    $or: [
      { recruitment_account_id: { $exists: false } },
      { recruitment_account_id: null },
      { recruitment_account_id: "" },
      { recruitment_account_id: DEFAULT_RECRUITMENT_ACCOUNT.id },
    ],
  };
}

export function recruitmentScope(teamId, accountId) {
  return { team_id: teamId, ...accountScope(accountId) };
}
