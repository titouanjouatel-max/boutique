import { createClientFromRequest } from "npm:@base44/sdk@0.8.40";

const badRequest = (error: string) => Response.json({ error }, { status: 400 });

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: "Unauthorized" }, { status: 401 });

    const { token } = await req.json();
    // Type vérifié : un objet (ex. { "$ne": null }) servirait d'opérateur de filtre.
    if (!token || typeof token !== "string") return badRequest("Token manquant");

    const admin = base44.asServiceRole.entities;
    const [invite] = await admin.TeamInvite.filter({ token });
    if (!invite) return badRequest("Lien d'invitation invalide.");
    if (invite.used) return badRequest("Ce lien a déjà été utilisé.");
    if (new Date(invite.expires_at).getTime() < Date.now()) {
      return badRequest("Ce lien a expiré (15 minutes).");
    }
    if (invite.team_id === user.id) {
      return badRequest("Vous êtes déjà propriétaire de cette équipe.");
    }

    await admin.User.update(user.id, {
      team_id: invite.team_id,
      team_role: "membre",
      perms: [],
      comptes_team_id: null,
    });
    await admin.TeamInvite.update(invite.id, { used: true, used_by_email: user.email });
    return Response.json({ ok: true });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
});
