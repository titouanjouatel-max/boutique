import { createClientFromRequest } from "npm:@base44/sdk@0.8.40";
import { CAMPAIGN_FORBIDDEN, canRunCampaigns } from "../../shared/campaignAccess.js";
import { advanceCampaign } from "../../shared/campaignEngine.js";
import { claimCampaign, releaseCampaign } from "../../shared/campaignLock.js";

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: "Unauthorized" }, { status: 401 });
    if (!(await canRunCampaigns(base44.asServiceRole, user))) {
      return Response.json({ error: CAMPAIGN_FORBIDDEN }, { status: 403 });
    }

    const { campaign_id } = await req.json().catch(() => ({}));
    const campaign = campaign_id
      ? await base44.entities.Campaign.get(campaign_id).catch(() => null)
      : null;
    if (!campaign) return Response.json({ error: "Campagne introuvable" }, { status: 404 });

    const token = await claimCampaign(base44, campaign);
    if (!token) return Response.json({ stage: campaign.stage, running: true, waiting: true });

    try {
      // Relecture : un autre appel a pu la faire avancer avant notre verrou.
      const current = await base44.entities.Campaign.get(campaign_id);
      return Response.json(await advanceCampaign(base44, current));
    } finally {
      await releaseCampaign(base44, campaign_id, token);
    }
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
});
