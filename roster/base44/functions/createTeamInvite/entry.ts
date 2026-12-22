import { createClientFromRequest } from "npm:@base44/sdk@0.8.40";

const INVITE_DURATION_MS = 15 * 60 * 1000;

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: "Unauthorized" }, { status: 401 });

    const teamId = user.team_id || user.id;
    const isAdmin = teamId === user.id || user.team_role === "admin";
    if (!isAdmin) return Response.json({ error: "Forbidden" }, { status: 403 });

    const token = (crypto.randomUUID() + crypto.randomUUID()).replaceAll("-", "");
    const expires_at = new Date(Date.now() + INVITE_DURATION_MS).toISOString();
    await base44.asServiceRole.entities.TeamInvite.create({
      token,
      team_id: teamId,
      expires_at,
      used: false,
    });

    const origin = req.headers.get("origin") || new URL(req.url).origin;
    return Response.json({ token, expires_at, url: `${origin}/join?token=${token}` });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
});
