import { createClientFromRequest } from "npm:@base44/sdk@0.8.40";
import {
  adultHitFields,
  allLeads,
  blockedVerdict,
  FINAL as FINAL_BLOCKED,
  needsAdultScan,
  NO_ADULT_LINK,
  scanLeads,
  splitAdultQueue,
} from "../../shared/campaignEngine.js";

const NETWORK_BATCH = 120;
const CONCURRENCY = 12;
const UPDATE_BATCH = 200;

const NO_LINK_FIELDS = { adult_platform: "", adult_url: "", adult_via: "" };

async function updateInBatches(db, rows) {
  for (let i = 0; i < rows.length; i += UPDATE_BATCH) {
    await db.entities.Lead.bulkUpdate(rows.slice(i, i + UPDATE_BATCH));
  }
}

function verdict({ lead, blocked, hit }) {
  const base = { id: lead.id, adult_checked: true, adult_blocked: !!blocked };
  if (blocked) return { ...base, score: 0, ...blockedVerdict(lead) };
  if (hit) {
    return { ...base, ...adultHitFields(hit), status: "kept", score: 100, reject_reason: "" };
  }
  return {
    ...base,
    ...NO_LINK_FIELDS,
    status: "rejected",
    score: 0,
    reject_reason: NO_ADULT_LINK,
  };
}

// Outil d'administration : revérifie les liens d'une campagne déjà terminée.
Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: "Unauthorized" }, { status: 401 });
    if (user.role !== "admin") return Response.json({ error: "Forbidden" }, { status: 403 });

    const { campaign_id, action = "process" } = await req.json().catch(() => ({}));
    if (!campaign_id) return Response.json({ error: "campaign_id requis" }, { status: 400 });

    const db = base44.asServiceRole;
    const campaign = await db.entities.Campaign.get(campaign_id).catch(() => null);
    if (!campaign) return Response.json({ error: "Campagne introuvable" }, { status: 404 });

    const min = campaign.min_followers || 1000;
    const max = campaign.max_followers || 50000;
    const leads = await allLeads(db, campaign_id);
    const eligible = leads.filter(
      (l) =>
        l.enriched &&
        !l.is_private &&
        (l.followers_count || 0) >= min &&
        (l.followers_count || 0) <= max,
    );
    const closeCampaign = (leads_kept, leads_rejected) =>
      db.entities.Campaign.update(campaign_id, {
        stage: "done",
        leads_kept,
        leads_rejected,
        error_message: "",
        last_checked: new Date().toISOString(),
      });

    if (action === "reset") {
      await updateInBatches(
        db,
        eligible.map((l) => ({
          id: l.id,
          adult_checked: false,
          adult_blocked: false,
          ...NO_LINK_FIELDS,
          status: "pending",
          score: 0,
          reject_reason: "",
        })),
      );
      await closeCampaign(0, leads.length - eligible.length);
      return Response.json({ reset: eligible.length, total: leads.length });
    }

    if (action !== "process") {
      return Response.json({ error: "Action inconnue." }, { status: 400 });
    }

    const { immediate, network } = splitAdultQueue(eligible.filter(needsAdultScan));
    const scanned = await scanLeads(network.slice(0, NETWORK_BATCH), CONCURRENCY);
    const updates = [...immediate, ...scanned].map(verdict);
    await updateInBatches(db, updates);

    const patches = new Map(updates.map((u) => [u.id, u]));
    const current = leads.map((l) => ({ ...l, ...patches.get(l.id) }));
    const eligibleIds = new Set(eligible.map((l) => l.id));
    const count = (test) => current.filter(test).length;
    const kept = count((l) => l.status === "kept");
    const rejected = count((l) => l.status === "rejected");
    await closeCampaign(kept, rejected);

    return Response.json({
      processed: updates.length,
      kept,
      rejected,
      inaccessible: count((l) => l.reject_reason === FINAL_BLOCKED),
      remaining: count((l) => eligibleIds.has(l.id) && needsAdultScan(l)),
    });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
});
