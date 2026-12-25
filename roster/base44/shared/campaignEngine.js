import { findLeadAdultLink, scanLead } from "./adultLinkScan.js";
import { ACTORS, getDatasetItems, getRun, startRun } from "./apify.js";
import { mapInBatches } from "./asyncBatch.js";
import {
  MAX_FOLLOWERS_TOTAL,
  perSourceLimit,
  sourceOf,
  startSources,
  usesFollowers,
} from "./campaignSources.js";
import {
  checkHardCriteria,
  normalizeFollowingItem,
  normalizePost,
  normalizeProfile,
  scoreLead,
  selectPostsForUser,
} from "./leadRules.js";

const MAX_ENRICH = 800;
const MAX_POSTS_PROFILES = 150;
const MAX_TARGET = 100;
const MAX_EXPANSION_ROUNDS = 3;
const EXPANSION_SOURCES = 2;
const ADULT_BATCH = 60;
const ADULT_CONCURRENCY = 8;
const PAGE_SIZE = 500;
const BULK_SIZE = 200;
const BULK_PARALLEL = 4;
const INACTIVE_MS = 14 * 86400000;

export const RUNNING_STAGES = ["following", "enrich", "posts", "adult"];

export const FINAL = "la présence de lien +18 n'a pas pu être vérifier";
export const RETRY_REASON = "Lien inaccessible — nouvelle tentative prévue";
export const NO_ADULT_LINK = "Aucun lien plateforme 18+";
const TARGET_REACHED = "Objectif de leads atteint";

const nowIso = () => new Date().toISOString();
const isKept = (lead) => lead.status === "kept";
const byScore = (a, b) => (b.score || 0) - (a.score || 0);
const needsEnrich = (lead) => !lead.enriched && !lead.is_private && lead.status !== "rejected";
const targetOf = (c) => Math.min(c.target_leads || 50, MAX_TARGET);
const slotsOf = (c, leads) => Math.max(targetOf(c) - leads.filter(isKept).length, 0);
const criteriaOf = (c) => ({
  min_followers: c.min_followers,
  max_followers: c.max_followers,
  active_only: c.active_only,
});
const updateCampaign = (base44, id, data) => base44.entities.Campaign.update(id, data);

// --- Accès aux données ---

export async function allLeads(base44, id) {
  const leads = [];
  for (let page = 0; ; page++) {
    const rows = await base44.entities.Lead.filter(
      { campaign_id: id },
      "id",
      PAGE_SIZE,
      page * PAGE_SIZE,
    );
    leads.push(...rows);
    if (rows.length < PAGE_SIZE) return leads;
  }
}

/** Équipe du créateur : sans elle, les lignes créées en service role seraient invisibles. */
async function teamIdFor(base44, c) {
  try {
    const client = base44.asServiceRole || base44;
    const [user] = await client.entities.User.filter({ id: c.created_by_id });
    return user?.team_id || c.created_by_id;
  } catch {
    return c.created_by_id;
  }
}

async function bulk(fn, rows) {
  const batches = [];
  for (let i = 0; i < rows.length; i += BULK_SIZE) batches.push(rows.slice(i, i + BULK_SIZE));
  await mapInBatches(batches, BULK_PARALLEL, (batch) => fn(batch));
}

const createLeads = (base44, rows) => bulk((b) => base44.entities.Lead.bulkCreate(b), rows);
const updateLeads = (base44, rows) => bulk((b) => base44.entities.Lead.bulkUpdate(b), rows);
const createPosts = (base44, rows) => bulk((b) => base44.entities.LeadPost.bulkCreate(b), rows);

// --- Lancement des étapes ---

async function startEnrich(base44, id, leads, extra = {}, appUrl = "") {
  const usernames = leads.filter(needsEnrich).slice(0, MAX_ENRICH).map((l) => l.username);
  if (!usernames.length) return null;

  const run = await startRun(ACTORS.profiles, { usernames }, { appUrl });
  const now = nowIso();
  await updateCampaign(base44, id, {
    stage: "enrich",
    stage_started_at: now,
    apify_run_id: run.runId,
    apify_dataset_id: run.datasetId,
    enrich_batch: usernames,
    last_checked: now,
    ...extra,
  });
  return { stage: "enrich", running: true, waiting: true };
}

async function startPosts(base44, c, leads) {
  const run = await startRun(
    ACTORS.posts,
    {
      directUrls: leads
        .slice(0, MAX_POSTS_PROFILES)
        .map((l) => `https://www.instagram.com/${l.username}/`),
      resultsType: "posts",
      resultsLimit: 1,
    },
    { appUrl: c.app_url },
  );
  const now = nowIso();
  await updateCampaign(base44, c.id, {
    stage: "posts",
    stage_started_at: now,
    apify_run_id: run.runId,
    apify_dataset_id: run.datasetId,
    last_checked: now,
  });
  return { stage: "posts", running: true, waiting: true };
}

async function startPostsForKept(base44, c, leads) {
  const todo = leads.filter((l) => isKept(l) && !l.posts_fetched);
  return todo.length ? startPosts(base44, c, todo) : finish(base44, c, leads);
}

/** Objectif non atteint : relance une recherche. Sinon, termine la campagne. */
async function finish(base44, c, leads) {
  const keptLeads = leads.filter(isKept);
  const kept = keptLeads.length;
  const target = targetOf(c);
  const counts = {
    leads_kept: kept,
    leads_rejected: leads.filter((l) => l.status === "rejected").length,
  };
  const scraped = (c.scraped_handles || []).map((h) => String(h).toLowerCase());
  const round = c.expansion_round || 0;

  if (kept < target && leads.some(needsEnrich)) {
    const started = await startEnrich(base44, c.id, leads, counts, c.app_url);
    if (started) return started;
  }

  if (c.auto_expand && kept < target && round < MAX_EXPANSION_ROUNDS) {
    const newSources = [...keptLeads]
      .sort(byScore)
      .map((l) => l.username)
      .filter((username) => !scraped.includes(username))
      .slice(0, EXPANSION_SOURCES);
    if (newSources.length) {
      const run = await startSources(c, newSources, { appUrl: c.app_url });
      const now = nowIso();
      await updateCampaign(base44, c.id, {
        stage: "following",
        stage_started_at: now,
        apify_run_id: run.runId,
        apify_dataset_id: run.datasetId,
        scraped_handles: [...scraped, ...newSources],
        expansion_round: round + 1,
        ...counts,
        last_checked: now,
      });
      return { stage: "following", running: true, waiting: true, expanding: true };
    }
  }

  if (c.adult_only && keptLeads.some((l) => !l.posts_fetched)) {
    return startPostsForKept(base44, c, leads);
  }

  await updateCampaign(base44, c.id, { stage: "done", ...counts, last_checked: nowIso() });
  return { stage: "done", running: false };
}

const finishWithFreshLeads = async (base44, c) =>
  finish(base44, c, await allLeads(base44, c.id));

// --- Traitement des résultats ---

async function handleFollowing(base44, c, items, leads) {
  const teamId = await teamIdFor(base44, c);
  const known = new Set(leads.map((l) => l.username));
  const limit = perSourceLimit(c);
  const fallbackSource = (c.scraped_handles || []).at(-1) || "";
  const perSource = {};
  const rows = [];

  for (const item of items) {
    const source = String(sourceOf(c, item) || fallbackSource).replace(/^@/, "").toLowerCase();
    if ((perSource[source] || 0) >= limit) continue;
    const lead = normalizeFollowingItem(item);
    if (!lead || known.has(lead.username)) continue;
    known.add(lead.username);
    perSource[source] = (perSource[source] || 0) + 1;
    rows.push({ ...lead, campaign_id: c.id, team_id: teamId, source_handle: source });
  }

  await createLeads(base44, rows);
  const all = [...leads, ...rows];
  const started = await startEnrich(base44, c.id, all, { leads_found: all.length }, c.app_url);
  return started || finish(base44, c, leads);
}

async function handleEnrich(base44, c, items, leads) {
  const byUsername = new Map(leads.map((l) => [l.username, l]));
  const seen = new Set();
  const updates = [];
  const inRange = [];

  for (const item of items) {
    const profile = normalizeProfile(item);
    const lead = profile && byUsername.get(profile.username);
    if (!lead || lead.enriched || seen.has(profile.username)) continue;
    seen.add(profile.username);

    const reason = checkHardCriteria(profile, criteriaOf(c));
    const update = {
      id: lead.id,
      ...profile,
      enriched: true,
      ...(reason
        ? { score: 0, status: "rejected", reject_reason: reason }
        : { status: "pending", reject_reason: "" }),
    };
    updates.push(update);
    if (!reason) inRange.push(update);
  }

  for (const username of c.enrich_batch || []) {
    const lead = byUsername.get(username);
    if (!lead || lead.enriched || seen.has(username)) continue;
    seen.add(username);
    updates.push({
      id: lead.id,
      enriched: true,
      status: "rejected",
      score: 0,
      reject_reason: "Profil non récupérable",
    });
  }

  await updateLeads(base44, updates);
  if (!inRange.length) return finishWithFreshLeads(base44, c);

  if (c.adult_only) {
    const now = nowIso();
    await updateCampaign(base44, c.id, {
      stage: "adult",
      stage_started_at: now,
      last_checked: now,
    });
    return { stage: "adult", running: true, waiting: false };
  }
  return startPosts(base44, c, inRange);
}

/** `adult_only` : les leads sont déjà retenus, on ne fait que dater leur dernier post. */
async function handlePostsDating(base44, c, items, leads) {
  const teamId = await teamIdFor(base44, c);
  const todo = leads.filter((l) => isKept(l) && !l.posts_fetched);
  const usernames = new Set(todo.map((l) => l.username));
  const latest = new Map();

  for (const item of items) {
    const post = normalizePost(item);
    if (!usernames.has(post.username)) continue;
    const previous = latest.get(post.username);
    if (previous && new Date(previous.posted_at) >= new Date(post.posted_at || 0)) continue;
    latest.set(post.username, post);
  }

  const posts = [];
  const updates = todo.map((lead) => {
    const post = latest.get(lead.username);
    if (post) posts.push({ ...post, campaign_id: c.id, team_id: teamId, lead_id: lead.id });
    const lastPostAt = post?.posted_at || "";
    const inactive =
      c.active_only && lastPostAt && Date.now() - new Date(lastPostAt).getTime() > INACTIVE_MS;
    return {
      id: lead.id,
      last_post_at: lastPostAt,
      posts_fetched: true,
      ...(inactive && {
        status: "rejected",
        score: 0,
        reject_reason: "Compte inactif (>14 j)",
      }),
    };
  });

  await createPosts(base44, posts);
  await updateLeads(base44, updates);
  return finishWithFreshLeads(base44, c);
}

async function handlePosts(base44, c, items, leads) {
  const teamId = await teamIdFor(base44, c);
  const candidates = leads.filter((l) => l.status === "pending" && l.enriched);
  const postsByUsername = new Map(candidates.map((l) => [l.username, []]));
  for (const item of items) {
    const post = normalizePost(item);
    postsByUsername.get(post.username)?.push(post);
  }

  const posts = [];
  const scored = candidates.map((lead) => {
    const found = postsByUsername.get(lead.username);
    const { selected, lastPostAt } = selectPostsForUser(found);
    for (const post of selected) {
      posts.push({ ...post, campaign_id: c.id, team_id: teamId, lead_id: lead.id });
    }
    return {
      id: lead.id,
      last_post_at: lastPostAt,
      posts_fetched: found.length > 0,
      ...scoreLead({ ...lead, last_post_at: lastPostAt }, criteriaOf(c)),
    };
  });

  let slots = slotsOf(c, leads);
  const updates = scored.sort(byScore).map((update) => {
    if (!isKept(update)) return update;
    if (slots > 0) {
      slots -= 1;
      return update;
    }
    return { ...update, status: "rejected", reject_reason: TARGET_REACHED };
  });

  await createPosts(base44, posts);
  await updateLeads(base44, updates);
  return finishWithFreshLeads(base44, c);
}

// --- Liens 18+ ---

/** Leads dont le lien reste à vérifier (jamais vérifiés, ou une seule tentative ratée). */
export const needsAdultScan = (lead) =>
  lead.status === "pending" &&
  lead.enriched &&
  (!lead.adult_checked || (lead.adult_blocked && lead.reject_reason !== FINAL));

/** Sépare les leads tranchés sans réseau de ceux dont la page doit être visitée. */
export function splitAdultQueue(todo) {
  const immediate = [];
  const network = [];
  for (const lead of todo) {
    const hit = findLeadAdultLink(lead);
    if (hit || !lead.external_url) immediate.push({ lead, blocked: false, hit });
    else network.push(lead);
  }
  return { immediate, network };
}

export const scanLeads = (leads, concurrency) =>
  mapInBatches(leads, concurrency, async (lead) => {
    try {
      return { lead, ...(await scanLead(lead)) };
    } catch {
      return { lead, blocked: true, hit: null };
    }
  });

/** Premier échec : on réessaiera. Second échec : le lead est gardé, avec la mention. */
export const blockedVerdict = (lead) =>
  lead.adult_blocked
    ? { status: "kept", reject_reason: FINAL }
    : { status: "pending", reject_reason: RETRY_REASON };

export const adultHitFields = (hit) => ({
  adult_platform: hit.platform,
  adult_url: hit.url || "",
  adult_via: hit.via || "",
});

async function adultStep(base44, c) {
  const leads = await allLeads(base44, c.id);
  let slots = slotsOf(c, leads);
  const todo = leads
    .filter(needsAdultScan)
    .sort((a, b) => (b.followers_count || 0) - (a.followers_count || 0));

  if (slots === 0) {
    await updateLeads(
      base44,
      todo.map((l) => ({
        id: l.id,
        status: "rejected",
        score: 0,
        reject_reason: TARGET_REACHED,
      })),
    );
    return finishWithFreshLeads(base44, c);
  }

  const { immediate, network } = splitAdultQueue(todo);
  const scanned = await scanLeads(network.slice(0, ADULT_BATCH), ADULT_CONCURRENCY);

  let retryPlanned = false;
  const updates = [...immediate, ...scanned].map(({ lead, blocked, hit }) => {
    const base = { id: lead.id, adult_checked: true, adult_blocked: !!blocked };
    if (blocked) {
      if (!lead.adult_blocked) retryPlanned = true;
      return { ...base, ...blockedVerdict(lead) };
    }
    if (hit && slots > 0) {
      slots -= 1;
      return { ...base, ...adultHitFields(hit), score: 100, status: "kept", reject_reason: "" };
    }
    return {
      ...base,
      score: 0,
      status: "rejected",
      reject_reason: hit ? TARGET_REACHED : NO_ADULT_LINK,
    };
  });
  await updateLeads(base44, updates);

  if ((network.length > ADULT_BATCH || retryPlanned) && slots > 0) {
    await updateCampaign(base44, c.id, { last_checked: nowIso() });
    return { stage: "adult", running: true, waiting: false };
  }
  return finishWithFreshLeads(base44, c);
}

// --- Machine à états ---

/**
 * Avance la campagne d'un cran. `waiting` : un run Apify est en cours ;
 * `running` sans `waiting` : l'appelant peut rappeler aussitôt.
 */
export async function advanceCampaign(base44, campaign) {
  const { stage } = campaign;
  if (!RUNNING_STAGES.includes(stage)) return { stage, running: false };
  if (stage === "adult") return adultStep(base44, campaign);

  const run = await getRun(campaign.apify_run_id);
  if (run.status === "RUNNING" || run.status === "READY") {
    await updateCampaign(base44, campaign.id, { last_checked: nowIso() });
    return { stage, running: true, waiting: true };
  }

  // Un run en échec peut avoir livré des résultats partiels : on les exploite.
  const items = stage === "following" && usesFollowers(campaign)
    ? await getDatasetItems(campaign.apify_dataset_id, MAX_FOLLOWERS_TOTAL)
    : await getDatasetItems(campaign.apify_dataset_id);
  if (run.status !== "SUCCEEDED" && !items.length) {
    await updateCampaign(base44, campaign.id, {
      stage: "error",
      error_message: `Run Apify ${run.status}`,
    });
    return { stage: "error", running: false };
  }
  if (items.length && items.every((item) => item?.error && !item.username)) {
    await updateCampaign(base44, campaign.id, {
      stage: "error",
      error_message: String(items[0].error).slice(0, 300),
      last_checked: nowIso(),
    });
    return { stage: "error", running: false };
  }

  const leads = await allLeads(base44, campaign.id);
  if (stage === "following") return handleFollowing(base44, campaign, items, leads);
  if (stage === "enrich") return handleEnrich(base44, campaign, items, leads);
  return campaign.adult_only
    ? handlePostsDating(base44, campaign, items, leads)
    : handlePosts(base44, campaign, items, leads);
}
