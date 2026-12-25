import { createClientFromRequest } from "npm:@base44/sdk@0.8.40";
import { secrets } from "base44:runtime";
import { getRun, webhookSecret } from "../../shared/apify.js";
import { creatorCanRun } from "../../shared/campaignAccess.js";
import { advanceCampaign } from "../../shared/campaignEngine.js";
import { claimCampaign, releaseCampaign } from "../../shared/campaignLock.js";

const TIME_BUDGET_MS = 90000;
const MAX_STEPS = 20;
const FINISHED = ["SUCCEEDED", "FAILED", "TIMED-OUT", "ABORTED"];

// Public : appelé par Apify, authentifié par l'empreinte du jeton.
Deno.serve(async (req) => {
  const deadline = Date.now() + TIME_BUDGET_MS;
  try {
    const apifyToken = secrets.get("APIFY_TOKEN");
    const received = req.headers.get("x-apify-webhook-secret");
    if (!apifyToken || received !== (await webhookSecret(apifyToken))) {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { runId } = await req.json().catch(() => ({}));
    if (!runId) return Response.json({ error: "runId requis" }, { status: 400 });

    const run = await getRun(encodeURIComponent(runId));
    if (!FINISHED.includes(run.status)) {
      return Response.json({ error: "Run non terminé" }, { status: 409 });
    }

    const db = createClientFromRequest(req).asServiceRole;
    const [campaign] = await db.entities.Campaign.filter(
      { apify_run_id: runId },
      "-updated_date",
      1,
    );
    // Le run peut finir avant l'enregistrement de son id : le 409 fait réessayer Apify.
    if (!campaign) {
      return Response.json({ error: "Campagne pas encore synchronisée" }, { status: 409 });
    }

    if (!(await creatorCanRun(db, campaign))) {
      return Response.json({ ok: true, skipped: "not_allowed" });
    }

    const token = await claimCampaign(db, campaign);
    if (!token) return Response.json({ ok: true, skipped: "already_processing" });

    let steps = 0;
    let stage = campaign.stage;
    try {
      while (steps < MAX_STEPS && Date.now() < deadline) {
        const current = await db.entities.Campaign.get(campaign.id);
        const result = await advanceCampaign(db, current);
        steps += 1;
        stage = result.stage;
        if (!result.running || result.waiting) break;
      }
    } finally {
      await releaseCampaign(db, campaign.id, token);
    }
    return Response.json({ ok: true, steps, stage });
  } catch (error) {
    // Apify ne montre pas la réponse : la cause doit rester dans les journaux.
    console.error("Webhook Apify en échec :", error?.message || error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});
