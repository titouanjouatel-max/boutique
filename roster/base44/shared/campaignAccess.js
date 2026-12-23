/** Les campagnes consomment les crédits du propriétaire de l'app : accès réservé à son équipe. */
export const CAMPAIGN_FORBIDDEN = "Vous n'avez pas le droit de lancer des campagnes.";

/**
 * Autorisés : l'admin de l'app, puis dans son équipe les admins et les membres
 * ayant le droit « recrutement ». `db` : client en service role.
 */
export async function canRunCampaigns(db, user) {
  if (!user) return false;
  if (user.role === "admin") return true;
  if (!user.team_id || user.team_id === user.id) return false;
  if (user.team_role !== "admin" && !(user.perms || []).includes("recrutement")) return false;
  const [owner] = await db.entities.User.filter({ id: user.team_id });
  return owner?.role === "admin";
}

/** Même contrôle pour le créateur d'une campagne, quand personne n'est connecté. */
export async function creatorCanRun(db, campaign) {
  const [creator] = await db.entities.User.filter({ id: campaign.created_by_id });
  return canRunCampaigns(db, creator);
}
