import { createClientFromRequest } from "npm:@base44/sdk@0.8.40";
import { creatorCanRun } from "../../shared/campaignAccess.js";
import { advanceCampaign, RUNNING_STAGES } from "../../shared/campaignEngine.js";
import { claimCampaign, releaseCampaign } from "../../shared/campaignLock.js";

const TIME_BUDGET_MS = 45000;
const MAX_STEPS = 12;

/** Avance d'un cran ; une exception est notée sur la campagne sans changer son étape. */
async function safeAdvance(db, current) {
  try {
    const result = await advanceCampaign(db, current);
    if (result && result.stage !== "error" && current.error_message) {
      await db.entities.Campaign.update(current.id, { error_message: "" });
    }
    return result;
  } catch (e) {
    const message = String(e?.message || e);
    console.error("Échec de progression de campagne:", message);
    await db.entities.Campaign
      .update(current.id, { error_message: message.slice(0, 300) })
      .catch(() => {});
    return { stage: current.stage, error: message, running: false };
  }
}

async function processCampaign(db, campaign, deadline) {
  if (!(await creatorCanRun(db, campaign))) {
    return { steps: 0, stage: campaign.stage, skipped: "not_allowed" };
  }
  const token = await claimCampaign(db, campaign);
  if (!token) return { steps: 0, stage: campaign.stage, skipped: "already_processing" };

  let steps = 0;
  let result = null;
  try {
    while (steps < MAX_STEPS && Date.now() < deadline) {
      const current = await db.entities.Campaign.get(campaign.id);
      result = await safeAdvance(db, current);
      steps += 1;
      if (!result || result.error || !result.running || result.waiting) break;
    }
  } finally {
    await releaseCampaign(db, campaign.id, token);
  }
  return { steps, stage: result?.stage || campaign.stage, error: result?.error };
}

Deno.serve(async (req) => {
  const deadline = Date.now() + TIME_BUDGET_MS;
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: "Unauthorized" }, { status: 401 });
    if (user.role !== "admin") return Response.json({ error: "Forbidden" }, { status: 403 });

    const db = base44.asServiceRole;
    const campaigns = (
      await Promise.all(
        RUNNING_STAGES.map((stage) =>
          db.entities.Campaign.filter({ stage }, "-updated_date", 50)
        ),
      )
    ).flat();

    const report = [];
    for (const campaign of campaigns) {
      if (Date.now() >= deadline) break;
      try {
        report.push(await processCampaign(db, campaign, deadline));
      } catch (e) {
        // Campagne supprimée entre-temps, par exemple : les autres continuent.
        console.error("Échec de progression de campagne:", e.message);
        report.push({ steps: 0, stage: campaign.stage, error: e.message });
      }
    }

    const failed = report.some((entry) => entry.error || entry.stage === "error");
    return Response.json({ campaigns: report.length, report }, { status: failed ? 500 : 200 });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
});
