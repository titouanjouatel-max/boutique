export const LOCK_TTL_MS = 2 * 60 * 1000;

/** Réserve la campagne pour l'appelant : renvoie le jeton, ou null si elle est déjà traitée. */
export async function claimCampaign(base44, campaign) {
  const token = crypto.randomUUID();
  const now = Date.now();
  const staleBefore = new Date(now - LOCK_TTL_MS).toISOString();

  await base44.entities.Campaign.updateMany(
    {
      id: campaign.id,
      $or: [{ processing_started_at: null }, { processing_started_at: { $lt: staleBefore } }],
    },
    { $set: { processing_started_at: new Date(now).toISOString(), processing_token: token } },
  );

  // La relecture départage deux appels simultanés.
  const current = await base44.entities.Campaign.get(campaign.id);
  return current?.processing_token === token ? token : null;
}

export async function releaseCampaign(base44, campaignId, token) {
  const current = await base44.entities.Campaign.get(campaignId);
  if (current?.processing_token !== token) return;
  await base44.entities.Campaign.update(campaignId, {
    processing_started_at: null,
    processing_token: "",
  });
}
