import { mapInBatches } from "./asyncBatch.js";
import { isSafeHttpUrl } from "./safeUrl.js";

const MAX_PAGES = 10;
const PARALLEL = 4;
const MAX_DEPTH = 2;
const CACHE_NAME = "adult-link-pages-v1";
const CACHE_TTL_MS = 6 * 3600 * 1000;
const CACHE_MAX_ENTRIES = 200;
const CACHE_MAX_CHARS = 750000;

const FETCH_HEADERS = {
  "User-Agent":
    "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0 Safari/537.36",
  "Accept-Language": "en-US,en;q=0.9",
  Accept: "text/html,application/xhtml+xml",
};

const NOT_A_HANDLE = /^(static|public|assets|files|help|about|terms|privacy|blog|login|signup|signin|search|action|home|contact|support|api|www|img|images|css|js|creators|creator|explore|discover|my|posts|post|profile|profiles|tags|category|share|download|app|jobs|press|safety|dmca|refund|store|shop|pricing|en|fr|es|de|it|pt|nl)$/i;
// Services de « lien en bio » et raccourcisseurs : seuls sites parcourus.
const HUB = /(allmylinks|beacons\.ai|bio\.link|snipfeed|hoo\.be|komi\.io|solo\.to|campsite\.bio|taplink|milkshake|tap\.bio|carrd\.co|linkin\.bio|stan\.store|lnk\.bio|direct\.me|link\.me|linktr\.ee|vyd\.co|sprout\.link|tapto\.day|shor\.by|zaap\.bio|bit\.ly|tinyurl|t\.co|linkpop|contactinbio|withkoji|flowcode|bouncy\.ai|onlyfans\.me|hypeddit|pillar\.io|later\.com|msha\.ke|mssg\.me|linkr\.bio|kit\.co|vsco\.co|cutt\.ly|rb\.gy|shorturl|s\.id|urlgeni|linkbio|leadlink|lnk\.to|beacons\.page)/i;
const NOISE = /(thanks\.is|sjv\.io|pxf\.io|kqzyfj|linksynergy|dpbolvw|anrdoezrs|awin1|wk5q\.net|shopmy|go\.shopmy|googletagmanager|google-analytics|doubleclick|sentry|amplitude|jsdelivr|gstatic|fonts\.|schema\.org|w3\.org|facebook\.com|youtube\.com|spotify\.com|apple\.com|amazon\.|twitter\.com|x\.com|pinterest|snapchat|threads\.net)|\.(png|jpe?g|svg|css|js|webp|ico|woff2?|mp4)(\?|$)/i;
// Lien masqué derrière une icône de plateforme (données JSON de la page).
const HIDDEN_RE = /(?:linkImage|icon|image)\\?":?\\?"[^"\\]*\/(OF|OnlyFans|Fansly|Fanvue|Fanfix|Passes|MYM)[-_]?\d*\.(?:png|svg|webp)\\?"[\s\S]{0,400}?(?:faceValue|title|label|text)\\?":?\\?"@?([A-Za-z0-9._-]{2,})\\?"/gi;
const AGE_GATE = /isAdult\s*:\s*(?:!0|true)|"isAdult"\s*:\s*true/;

const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// L'ordre donne la priorité.
const PLATFORMS = [
  ["OnlyFans", "onlyfans.com"],
  ["Fansly", "fansly.com"],
  ["Fanvue", "fanvue.com"],
  ["Passes", "passes.com"],
  ["Fanfix", "fanfix.io", "\\/@?"],
  ["MYM", "mym.fans"],
  ["LoyalFans", "loyalfans.com"],
  ["FanCentro", "fancentro.com"],
  ["Slushy", "slushy.com"],
  ["Scrile", "scrile.com"],
  ["Sheer", "sheer.com"],
  ["ManyVids", "manyvids.com", "\\/(?:Profile\\/)?"],
  ["JustForFans", "justfor.fans"],
  ["Chaturbate", "chaturbate.com"],
].map(([platform, domain, separator = "\\/"]) => ({
  platform,
  regex: new RegExp(`${escapeRegex(domain)}${separator}([A-Za-z0-9._-]{2,})`, "gi"),
}));

const ICONS = {
  of: "OnlyFans",
  onlyfans: "OnlyFans",
  fansly: "Fansly",
  fanvue: "Fanvue",
  fanfix: "Fanfix",
  passes: "Passes",
  mym: "MYM",
};

const BASE = {
  OnlyFans: "https://onlyfans.com/",
  Fansly: "https://fansly.com/",
  Fanvue: "https://fanvue.com/",
  Fanfix: "https://fanfix.io/",
  Passes: "https://passes.com/",
  MYM: "https://mym.fans/",
};

const TITLE_PLATFORMS = [
  ["OnlyFans", /only\s*fans|0nlyfans/i],
  ["Fansly", /fansly/i],
  ["Fanvue", /fanvue/i],
  ["Fanfix", /fanfix/i],
  ["MYM", /\bmym\b/i],
  ["Passes", /\bpasses\b/i],
];

const TARGET_PARAMS = ["url", "target", "destination", "redirect", "redirect_url", "btn_url", "u"];

// --- Récupération des pages --------------------------------------------------

async function rawFetch(url, ms) {
  if (!isSafeHttpUrl(url)) return null;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), ms);
  try {
    const res = await fetch(url, {
      signal: controller.signal,
      redirect: "follow",
      headers: FETCH_HEADERS,
    });
    if (!res.ok || !isSafeHttpUrl(res.url)) {
      await res.body?.cancel();
      return null;
    }
    return { html: await res.text(), finalUrl: res.url };
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

/** Repli quand le site refuse la requête directe. */
async function readerFetch(url, ms) {
  if (!isSafeHttpUrl(url)) return null;
  const page = await rawFetch("https://r.jina.ai/" + url, ms);
  return page && { html: page.html, finalUrl: url };
}

const memoryCache = new Map();
const cacheKey = (url) => `https://cache.local/?u=${encodeURIComponent(url)}`;
const isFresh = (entry) => !!entry && Date.now() - entry.at < CACHE_TTL_MS;

function remember(url, entry) {
  memoryCache.delete(url);
  if (memoryCache.size >= CACHE_MAX_ENTRIES) {
    memoryCache.delete(memoryCache.keys().next().value);
  }
  memoryCache.set(url, entry);
}

async function readCache(url) {
  const entry = memoryCache.get(url);
  if (isFresh(entry)) return entry.page;
  try {
    const store = await caches.open(CACHE_NAME);
    const stored = await (await store.match(cacheKey(url)))?.json();
    if (!isFresh(stored)) return null;
    remember(url, stored);
    return stored.page;
  } catch {
    return null; // Cache Storage indisponible
  }
}

async function writeCache(url, page) {
  if (page.html.length > CACHE_MAX_CHARS) return;
  const entry = { at: Date.now(), page };
  remember(url, entry);
  try {
    const store = await caches.open(CACHE_NAME);
    await store.put(cacheKey(url), new Response(JSON.stringify(entry)));
  } catch {
    // Cache Storage indisponible : le cache mémoire suffit.
  }
}

async function getPage(url, ms = 6000) {
  const cached = await readCache(url);
  if (cached) return cached;
  const page = (await rawFetch(url, ms)) || (await readerFetch(url, ms));
  if (page) await writeCache(url, page);
  return page;
}

function host(url) {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return "";
  }
}

// --- Détection dans un texte -------------------------------------------------

function decodeEscapedText(input) {
  const fromHex = (_, hex) => String.fromCharCode(parseInt(hex, 16));
  let text = String(input || "");
  for (let pass = 0; pass < 2; pass++) {
    text = text
      .replace(/\\u([0-9a-f]{4})/gi, fromHex)
      .replace(/\\x([0-9a-f]{2})/gi, fromHex)
      .replace(/\\\//g, "/")
      .replace(/&quot;|&#34;/g, '"')
      .replace(/&amp;/g, "&")
      .replace(/&#x27;|&#39;/gi, "'");
  }
  return text;
}

export function findAdultLink(html) {
  const text = String(html || "");
  for (const { platform, regex } of PLATFORMS) {
    for (const match of text.matchAll(regex)) {
      if (!NOT_A_HANDLE.test(match[1])) return { platform, url: "https://" + match[0] };
    }
  }
  return null;
}

export function findHiddenAdultLink(html) {
  const text = String(html || "");
  HIDDEN_RE.lastIndex = 0;
  let match;
  while ((match = HIDDEN_RE.exec(text))) {
    const platform = ICONS[match[1].toLowerCase()];
    if (platform && !NOT_A_HANDLE.test(match[2])) {
      return { platform, url: BASE[platform] + match[2] };
    }
  }
  return null;
}

export function findAgeGatedLink(html) {
  return AGE_GATE.test(String(html || "")) ? { platform: "Lien 18+", url: "" } : null;
}

function detect(html, src) {
  const text = decodeEscapedText(html);
  const link = findAdultLink(text) || findHiddenAdultLink(text);
  if (link) return link;
  const gated = findAgeGatedLink(text);
  return gated && { ...gated, url: src || "" };
}

// --- Beacons : données de la page encodées en base64 inversé -----------------

function decodeBeaconsBlock(block) {
  const reversed = [...block].reverse().join("");
  for (let offset = 0; offset < 8; offset++) {
    try {
      const chars = reversed.slice(offset).replace(/=+$/, "").replace(/-/g, "+").replace(/_/g, "/");
      const binary = atob(chars.padEnd(Math.ceil(chars.length / 4) * 4, "="));
      const bytes = Uint8Array.from(binary, (c) => c.charCodeAt(0));
      return JSON.parse(decodeURIComponent(new TextDecoder().decode(bytes)));
    } catch {
      // Mauvais décalage : on essaie le suivant.
    }
  }
  return null;
}

function withBeaconsPayload(html, finalUrl) {
  if (!finalUrl.includes("beacons.ai")) return html;
  for (const [block] of html.matchAll(/[A-Za-z0-9+/_=-]{500,}/g)) {
    const payload = decodeBeaconsBlock(block);
    if (payload) return html + "\n" + JSON.stringify(payload);
  }
  return html;
}

// --- Liens à suivre ----------------------------------------------------------

/** Destination réelle d'un lien de redirection (`?url=…`), 2 niveaux au plus. */
function unwrapTargetUrl(raw) {
  let current = decodeEscapedText(raw);
  for (let i = 0; i < 2; i++) {
    let target;
    try {
      const { searchParams } = new URL(current);
      target = TARGET_PARAMS.map((name) => searchParams.get(name)).find(Boolean);
      if (target && !/^https?:\/\//i.test(target)) target = decodeURIComponent(target);
    } catch {
      break;
    }
    if (!target || !/^https?:\/\//i.test(target)) break;
    current = target;
  }
  return current;
}

const cleanTitle = (raw) =>
  decodeEscapedText(raw)
    .replace(/<[^>]*>/g, " ")
    .replace(/\s+/g, " ")
    .trim();

function extractCandidates(html) {
  const text = decodeEscapedText(html);
  const found = new Map();
  const add = (rawUrl, rawTitle = "") => {
    const url = unwrapTargetUrl(rawUrl);
    if (NOISE.test(url)) return;
    const title = cleanTitle(rawTitle);
    if (!found.has(url) || (title && !found.get(url))) found.set(url, title);
  };

  const urlThenTitle = /"url":"(http[^"]+)"[\s\S]{0,300}?"title":"([^"]{0,120})"/g;
  const titleThenUrl = /"title":"([^"]{0,120})"[\s\S]{0,300}?"url":"(http[^"]+)"/g;
  for (const [, url, title] of text.matchAll(urlThenTitle)) add(url, title);
  for (const [, title, url] of text.matchAll(titleThenUrl)) add(url, title);
  for (const [, url] of text.matchAll(/"url":"(http[^"]+)"/g)) add(url);
  for (const [, attrs, content] of text.matchAll(/<a\s([^>]*)>([\s\S]{0,500}?)<\/a>/gi)) {
    const href = attrs.match(/(?:^|\s)href=["'](https?:\/\/[^"']+)["']/i)?.[1];
    const label = attrs.match(/(?:^|\s)(?:aria-label|title)=(?:"([^"]*)"|'([^']*)')/i);
    if (href) add(href, label?.[1] || label?.[2] || content);
  }
  for (const [, url] of text.matchAll(/href="(http[^"]+)"/gi)) add(url);
  const redirects = /(?:REDIRECT_URL|redirectUrl|location\.href)["']?\s*[=:]\s*["'](http[^"']+)["']/g;
  for (const [, url] of text.matchAll(redirects)) add(url);

  return [...found].map(([url, title]) => ({ url, title }));
}

const platformInTitle = (title) =>
  TITLE_PLATFORMS.find(([, regex]) => regex.test(title))?.[0] || null;

/** Parcourt le lien en bio par niveaux, à la recherche d'une plateforme adulte. */
export async function scanBioLink(startUrl) {
  const seen = new Set([startUrl]);
  let level = [startUrl];
  let pagesLeft = MAX_PAGES;
  let anyPage = false;
  let hadFetchFailure = false;
  let titleGuess = null;

  /** Analyse une page : renvoie un résultat, ou ajoute ses liens à `next`. */
  const analyse = (url, page, depth, next) => {
    const finalUrl = page.finalUrl || url;
    const direct =
      findAdultLink(finalUrl) || detect(withBeaconsPayload(page.html, finalUrl), finalUrl);
    if (direct) return { ...direct, via: depth === 0 ? null : url };
    if (depth >= MAX_DEPTH) return null;

    const pageHost = host(finalUrl);
    const maxLinks = depth === 0 ? 8 : 3;
    let queued = 0;
    for (const candidate of extractCandidates(page.html)) {
      const adult = findAdultLink(candidate.url);
      if (adult) return { ...adult, via: url };

      const candidateHost = host(candidate.url);
      if (!candidateHost || seen.has(candidate.url)) continue;
      const platform = platformInTitle(candidate.title);
      if (platform && !titleGuess && HUB.test(pageHost)) {
        titleGuess = { platform, url: candidate.url, via: url };
      }
      if (candidateHost === pageHost || !HUB.test(candidateHost) || queued >= maxLinks) continue;
      seen.add(candidate.url);
      next.push(candidate.url);
      queued += 1;
    }
    return null;
  };

  for (let depth = 0; depth <= MAX_DEPTH && level.length && pagesLeft > 0; depth++) {
    const next = [];
    const urls = level.slice(0, pagesLeft);
    pagesLeft -= urls.length;

    // Par tranches, pour s'arrêter dès qu'un lien est trouvé.
    for (let start = 0; start < urls.length; start += PARALLEL) {
      const batch = urls.slice(start, start + PARALLEL);
      const pages = await mapInBatches(batch, PARALLEL, (url) =>
        getPage(url, depth === 0 ? 6000 : 5000)
      );
      for (const [i, page] of pages.entries()) {
        if (!page) {
          hadFetchFailure = true;
          continue;
        }
        anyPage = true;
        const hit = analyse(batch[i], page, depth, next);
        if (hit) return { blocked: false, hit };
      }
    }
    level = next;
  }

  if (titleGuess) return { blocked: false, hit: titleGuess };
  return { blocked: !anyPage || hadFetchFailure, hit: null };
}

/** Sans réseau : lien écrit directement dans la bio ou l'URL externe. */
export function findLeadAdultLink(lead) {
  return detect(`${lead.biography || ""} ${lead.external_url || ""}`);
}

export async function scanLead(lead) {
  const hit = findLeadAdultLink(lead);
  if (hit) return { blocked: false, hit: { ...hit, via: null } };
  if (!lead.external_url || !isSafeHttpUrl(lead.external_url)) {
    return { blocked: false, hit: null };
  }
  return scanBioLink(lead.external_url);
}
