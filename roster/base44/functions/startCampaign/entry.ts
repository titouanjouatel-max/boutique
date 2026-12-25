import { createClientFromRequest } from "npm:@base44/sdk@0.8.40";
import { appUrlFromRequest } from "../../shared/apify.js";
import { CAMPAIGN_FORBIDDEN, canRunCampaigns } from "../../shared/campaignAccess.js";
import { RUNNING_STAGES } from "../../shared/campaignEngine.js";
import { startSources } from "../../shared/campaignSources.js";

const MAX_SOURCES = 50;

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: "Unauthorized" }, { status: 401 });
    if (!(await canRunCampaigns(base44.asServiceRole, user))) {
      return Response.json({ error: CAMPAIGN_FORBIDDEN }, { status: 403 });
    }

    const { campaign_id } = await req.json().catch(() => ({}));
    if (!campaign_id) return Response.json({ error: "campaign_id requis" }, { status: 400 });

    const campaign = await base44.entities.Campaign.get(campaign_id).catch(() => null);
    if (!campaign) return Response.json({ error: "Campagne introuvable" }, { status: 404 });
    if (RUNNING_STAGES.includes(campaign.stage)) {
      return Response.json({ error: "Campagne déjà en cours" }, { status: 400 });
    }

    const usernames = (campaign.source_handles || [])
      .map((handle) => String(handle).trim().replace(/^@/, "").toLowerCase())
      .filter(Boolean)
      .slice(0, MAX_SOURCES);
    if (!usernames.length) {
      return Response.json({ error: "Aucun compte source" }, { status: 400 });
    }

    const appUrl = appUrlFromRequest(req) || campaign.app_url || "";
    const { runId, datasetId } = await startSources(campaign, usernames, { appUrl });
    const now = new Date().toISOString();
    await base44.entities.Campaign.update(campaign_id, {
      stage: "following",
      stage_started_at: now,
      scraped_handles: usernames,
      expansion_round: 0,
      apify_run_id: runId,
      apify_dataset_id: datasetId,
      error_message: "",
      app_url: appUrl,
      last_checked: now,
    });

    return Response.json({ ok: true, stage: "following", runId });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
});
