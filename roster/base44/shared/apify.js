import { secrets } from "base44:runtime";

const API = "https://api.apify.com/v2";

export const ACTORS = {
  following: "datavoyantlab~instagram-following-scraper",
  followers: "scraping_solutions~instagram-scraper-followers-following-no-cookies",
  profiles: "apify~instagram-profile-scraper",
  posts: "apify~instagram-scraper",
};

const RUN_EVENTS = [
  "ACTOR.RUN.SUCCEEDED",
  "ACTOR.RUN.FAILED",
  "ACTOR.RUN.TIMED_OUT",
  "ACTOR.RUN.ABORTED",
];

export function token() {
  const value = secrets.get("APIFY_TOKEN") || globalThis.Deno?.env.get("APIFY_TOKEN");
  if (!value) throw new Error("APIFY_TOKEN manquant");
  return value;
}

/** SHA-256 en hexadécimal minuscule : authentifie le webhook sans exposer le jeton. */
export async function webhookSecret(value) {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value));
  return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

/** URL publique de cette app, "" en local ou si elle est inconnue. */
export function appUrlFromRequest(req) {
  try {
    const raw = req.headers.get("origin") || new URL(req.url).origin;
    const url = new URL(raw);
    const local = ["localhost", "127.0.0.1"].includes(url.hostname);
    return url.protocol === "https:" && !local ? url.origin : "";
  } catch {
    return "";
  }
}

const postJson = (url, input) =>
  fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });

const excerpt = (json) => JSON.stringify(json).slice(0, 300);

export async function startRun(
  actorId,
  input,
  { timeoutSecs = 3600, memoryMbytes = 1024, appUrl = "" } = {},
) {
  const secret = token();
  let url =
    `${API}/acts/${actorId}/runs?token=${secret}&timeout=${timeoutSecs}&memory=${memoryMbytes}`;
  // Sans URL publique, la campagne avance par l'automatisation et le polling.
  if (/^https:\/\//.test(appUrl)) {
    const webhookKey = await webhookSecret(secret);
    const webhooks = [
      {
        eventTypes: RUN_EVENTS,
        requestUrl: `${appUrl}/functions/apifyCampaignWebhook`,
        // Sans guillemets : Apify ne remplace pas les variables placées dans une chaîne.
        payloadTemplate: '{"runId":{{resource.id}}}',
        headersTemplate: JSON.stringify({ "x-apify-webhook-secret": webhookKey }),
      },
    ];
    url += "&webhooks=" + encodeURIComponent(btoa(JSON.stringify(webhooks)));
  }

  const res = await postJson(url, input);
  const json = await res.json().catch(() => ({}));
  if (!res.ok || !json.data?.id) throw new Error(`Apify start failed: ${excerpt(json)}`);
  return { runId: json.data.id, datasetId: json.data.defaultDatasetId };
}

/** Run synchrone : attend la fin et renvoie directement les items. */
export async function runSync(actorId, input, limit = 200) {
  const res = await postJson(
    `${API}/acts/${actorId}/run-sync-get-dataset-items?token=${token()}&clean=true&limit=${limit}`,
    input,
  );
  const json = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(`Apify sync run failed: ${excerpt(json)}`);
  return Array.isArray(json) ? json : [];
}

export async function getRun(runId) {
  const res = await fetch(`${API}/actor-runs/${runId}?token=${token()}`);
  const json = await res.json().catch(() => ({}));
  if (!res.ok || !json.data) throw new Error(`Apify run status failed: ${excerpt(json)}`);
  return json.data;
}

export async function getDatasetItems(datasetId, limit = 2000) {
  const res = await fetch(
    `${API}/datasets/${datasetId}/items?clean=true&limit=${limit}&token=${token()}`,
  );
  if (!res.ok) throw new Error(`Apify dataset fetch failed (${res.status})`);
  return res.json();
}
