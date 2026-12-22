import { createClientFromRequest } from "npm:@base44/sdk@0.8.44";

const URL_DURATION_SECONDS = 300;

const fail = (error: string, status: number) => Response.json({ error }, { status });

export default async function (req: Request) {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return fail("Unauthorized", 401);

    const body = (await req.json().catch(() => ({}))) || {};
    const { activity_id } = body;
    if (typeof activity_id !== "string" || !activity_id) return fail("activity_id requis", 400);

    // Lecture avec les droits de l'utilisateur : la RLS protège les autres équipes.
    const activity = await base44.entities.CategoryActivity.get(activity_id).catch(() => null);
    if (!activity?.file_uri || activity.type !== "file") return fail("Fichier introuvable", 404);

    const { signed_url } = await base44.asServiceRole.integrations.Core.CreateFileSignedUrl({
      file_uri: activity.file_uri,
      expires_in: URL_DURATION_SECONDS,
    });
    return Response.json({ signed_url });
  } catch (error) {
    return fail(error.message, 500);
  }
}
