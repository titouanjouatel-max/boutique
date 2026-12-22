import { createClientFromRequest } from "npm:@base44/sdk@0.8.40";

const LEAD_FIELDS = [
  "handle",
  "plateforme",
  "nombre_abonnes",
  "niche",
  "stage",
  "date_prochain_suivi",
  "date_ajout",
  "date_dernier_contact",
];
const STAGES = [
  "Nouveau",
  "Contacté",
  "Répondu",
  "Appel réservé",
  "En négociation",
  "Signé",
  "Perdu",
];
const NOTE_TYPES = ["note", "contact", "stage_change"];
const DEFAULT_ACCOUNT_ID = "default";
const MAX_ORDER = 500;

const fail = (error: string, status: number) => Response.json({ error }, { status });

function pickLeadData(input: Record<string, any>) {
  return Object.fromEntries(
    LEAD_FIELDS.filter((key) => input?.[key] !== undefined).map((key) => [key, input[key]]),
  );
}

function accountScope(accountId: string) {
  if (accountId !== DEFAULT_ACCOUNT_ID) return { recruitment_account_id: accountId };
  return {
    $or: [
      { recruitment_account_id: { $exists: false } },
      { recruitment_account_id: null },
      { recruitment_account_id: "" },
      { recruitment_account_id: DEFAULT_ACCOUNT_ID },
    ],
  };
}

function isValidOrder(order: unknown, leadId: string): order is string[] {
  return Array.isArray(order) &&
    order.length > 0 &&
    order.length <= MAX_ORDER &&
    order.every((id) => typeof id === "string" && id) &&
    new Set(order).size === order.length &&
    order.includes(leadId);
}

/** `get` rejette un id inconnu : on le traite comme un enregistrement absent. */
async function getOrNull(entity: any, id: string) {
  try {
    return await entity.get(id);
  } catch (error) {
    if (error?.status && error.status < 500) return null;
    throw error;
  }
}

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return fail("Unauthorized", 401);

    const teamId = user.team_id || user.id;
    const allowed = teamId === user.id ||
      user.team_role === "admin" ||
      (user.perms || []).includes("leads");
    if (!allowed) return fail("Permission de gestion des leads requise.", 403);

    const body = (await req.json().catch(() => ({}))) || {};
    const { action } = body;
    const { CrmLead, CrmNote, RecruitmentAccount } = base44.asServiceRole.entities;

    if (action === "createAccount") {
      const name = String(body.name || "").trim();
      if (!name || name.length > 80) {
        return fail("Nom de compte requis (80 caractères maximum).", 400);
      }
      const account = await RecruitmentAccount.create({ name, team_id: teamId });
      return Response.json({ account });
    }

    const accountId = body.account_id;
    if (typeof accountId !== "string" || !accountId) {
      return fail(
        "Compte de recrutement requis. Rechargez la page puis sélectionnez votre compte.",
        400,
      );
    }
    if (accountId !== DEFAULT_ACCOUNT_ID) {
      const account = await getOrNull(RecruitmentAccount, accountId);
      if (!account || account.team_id !== teamId) {
        return fail("Compte de recrutement introuvable.", 404);
      }
    }

    const data = pickLeadData(body.data || {});

    if (action === "create") {
      if (!String(data.handle || "").trim()) return fail("Handle requis.", 400);
      const lead = await CrmLead.create({
        ...data,
        team_id: teamId,
        recruitment_account_id: accountId,
      });
      return Response.json({ lead });
    }

    const leadId = String(body.id || body.lead_id || "");
    if (!leadId) return fail("Lead requis.", 400);
    const lead = await getOrNull(CrmLead, leadId);
    if (
      !lead ||
      lead.team_id !== teamId ||
      (lead.recruitment_account_id || DEFAULT_ACCOUNT_ID) !== accountId
    ) {
      return fail("Lead introuvable dans ce compte.", 404);
    }

    if (action === "update") {
      if (body.order === undefined) {
        return Response.json({ lead: await CrmLead.update(leadId, data) });
      }

      const { order } = body;
      const stage = data.stage || lead.stage || "Nouveau";
      if (!isValidOrder(order, leadId) || !STAGES.includes(stage)) {
        return fail("Enregistrement impossible.", 400);
      }
      const column = await CrmLead.filter(
        { team_id: teamId, ...accountScope(accountId), id: { $in: order } },
        "-created_date",
        MAX_ORDER,
      );
      const sameStage = column.every(
        (item: any) => item.id === leadId || (item.stage || "Nouveau") === stage,
      );
      if (column.length !== order.length || !sameStage) {
        return fail("Enregistrement impossible.", 400);
      }
      await CrmLead.bulkUpdate(
        order.map((id, index) => ({
          id,
          ...(id === leadId ? data : {}),
          sort_order: index,
        })),
      );
      return Response.json({ lead: { ...lead, ...data, sort_order: order.indexOf(leadId) } });
    }

    if (action === "delete") {
      await CrmNote.deleteMany({ team_id: teamId, lead_id: leadId });
      await CrmLead.delete(leadId);
      return Response.json({ ok: true });
    }

    if (action === "note") {
      const texte = String(body.note?.texte || "").trim().slice(0, 5000);
      if (!texte) return fail("Note vide.", 400);
      const note = await CrmNote.create({
        team_id: teamId,
        lead_id: leadId,
        texte,
        type: NOTE_TYPES.includes(body.note.type) ? body.note.type : "note",
        timestamp: body.note.timestamp || new Date().toISOString(),
      });
      return Response.json({ note });
    }

    return fail("Action inconnue.", 400);
  } catch (error) {
    return fail(error.message, 500);
  }
});
