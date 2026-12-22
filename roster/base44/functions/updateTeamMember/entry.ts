import { createClientFromRequest } from "npm:@base44/sdk@0.8.40";

const ALLOWED_PERMS = ["comptes", "leads", "recrutement"];

const fail = (error: string, status: number) => Response.json({ error }, { status });

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return fail("Unauthorized", 401);

    const teamId = user.team_id || user.id;
    const isAdmin = teamId === user.id || user.team_role === "admin";
    if (!isAdmin) return fail("Forbidden", 403);

    const { member_id, team_role, perms, remove } = await req.json();
    if (!member_id) return fail("member_id manquant", 400);
    if (member_id === teamId) return fail("Le propriétaire ne peut pas être modifié.", 400);

    const users = base44.asServiceRole.entities.User;
    const target = (await users.filter({ id: member_id }))[0];
    if (!target || target.team_id !== teamId) {
      return fail("Membre introuvable dans votre équipe.", 404);
    }

    if (remove) {
      // Le membre retiré redevient propriétaire de sa propre équipe.
      await users.update(member_id, {
        team_id: member_id,
        team_role: "admin",
        perms: [],
        comptes_team_id: null,
      });
      return Response.json({ ok: true, removed: true });
    }

    const data: Record<string, unknown> = {};
    if (team_role === "admin" || team_role === "membre") data.team_role = team_role;
    if (Array.isArray(perms)) data.perms = perms.filter((p) => ALLOWED_PERMS.includes(p));
    if (Object.keys(data).length) {
      // Les règles d'accès des Comptes s'appuient sur ce champ.
      const next = { ...target, ...data };
      const canEditComptes = next.team_role === "admin" || (next.perms || []).includes("comptes");
      data.comptes_team_id = canEditComptes ? teamId : null;
      await users.update(member_id, data);
    }
    return Response.json({ ok: true });
  } catch (error) {
    return fail(error.message, 500);
  }
});
