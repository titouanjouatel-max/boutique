import { createClientFromRequest } from "npm:@base44/sdk@0.8.40";
import { CAMPAIGN_FORBIDDEN, canRunCampaigns } from "../../shared/campaignAccess.js";
import { scanLeads } from "../../shared/campaignEngine.js";

const BATCH = 20;
const CONCURRENCY = 4;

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

    const leads = await base44.entities.Lead.filter({ campaign_id }, "-score", 500);
    const eligible = leads.filter(
      (l) => (l.external_url || l.biography) && (!l.adult_checked || l.adult_blocked),
    );
    const results = await scanLeads(eligible.slice(0, BATCH), CONCURRENCY);

    if (results.length) {
      await base44.entities.Lead.bulkUpdate(
        results.map(({ lead, blocked, hit }) => ({
          id: lead.id,
          adult_checked: true,
          adult_blocked: !!blocked,
          adult_platform: hit ? hit.platform : "",
          adult_url: hit ? hit.url : "",
          adult_via: hit?.via || "",
        })),
      );
    }

    const inaccessible = results.filter((r) => r.blocked).length;
    return Response.json({
      scanned: results.length,
      found: results.filter((r) => r.hit).length,
      inaccessible,
      remaining: Math.max(0, eligible.length - (results.length - inaccessible)),
    });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
});
