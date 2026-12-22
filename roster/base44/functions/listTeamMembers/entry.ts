import { createClientFromRequest } from "npm:@base44/sdk@0.8.40";

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: "Unauthorized" }, { status: 401 });

    const teamId = user.team_id || user.id;
    const users = base44.asServiceRole.entities.User;
    const [owner, team] = await Promise.all([
      users.filter({ id: teamId }),
      users.filter({ team_id: teamId }),
    ]);

    const members = [...owner, ...team.filter((m) => m.id !== teamId)].map((m) => ({
      id: m.id,
      email: m.email,
      full_name: m.full_name,
      nickname: m.nickname,
      team_role: m.id === teamId ? "owner" : m.team_role || "membre",
      perms: m.perms || [],
    }));

    return Response.json({ members });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
});
