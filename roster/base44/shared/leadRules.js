export const DEFAULT_MIN_FOLLOWERS = 1000;
export const DEFAULT_MAX_FOLLOWERS = 50000;
export const LINK_SERVICES = ["linktr.ee", "allmylinks", "beacons", "fansly"];
export const BIO_KEYWORDS = ["18", "more of me"];
export const LINK_HIGHLIGHT_TITLES = ["link", "links", "🔗"];
export const POINTS = { linkService: 50, bioKeyword: 20, recentPost: 30, linkHighlight: 40 };

const DAY_MS = 86400000;
const INACTIVE_DAYS = 14;
const RECENT_DAYS = 7;
const CAPTION_MAX = 2000;

/** Première valeur renseignée (0 et false comptent comme des valeurs). */
export function pick(obj, keys) {
  for (const key of keys) {
    const value = obj?.[key];
    if (value !== undefined && value !== null && value !== "") return value;
  }
  return undefined;
}

const text = (obj, ...keys) => String(pick(obj, keys) ?? "");
const number = (obj, ...keys) => Number(pick(obj, keys) || 0);
const bool = (obj, ...keys) => Boolean(pick(obj, keys));
const cleanUsername = (value) => String(value).replace(/^@/, "").toLowerCase();

export function normalizeFollowingItem(raw) {
  const item = raw?.following_user || raw?.user || raw;
  const username = pick(item, ["username", "userName", "handle", "ownerUsername"]);
  if (!username) return null;
  return {
    username: cleanUsername(username),
    full_name: text(item, "fullName", "full_name", "name"),
    is_private: bool(item, "isPrivate", "is_private"),
    is_verified: bool(item, "isVerified", "is_verified"),
    profile_pic_url: text(item, "profilePicUrl", "profilePicUrlHD", "profile_pic_url"),
    followers_count: number(
      item,
      "followersCount",
      "followers",
      "follower_count",
      "edge_followed_by",
    ),
  };
}

function highlightTitles(item) {
  const list = ["highlightReels", "highlights", "highlight_reels", "storyHighlights"]
    .map((key) => item[key])
    .find(Array.isArray);
  return (list || [])
    .map((h) => (typeof h === "string" ? h : text(h, "title", "name")))
    .filter(Boolean);
}

export function normalizeProfile(item) {
  const username = pick(item, ["username", "userName"]);
  if (!username) return null;
  return {
    username: cleanUsername(username),
    full_name: text(item, "fullName", "full_name"),
    biography: text(item, "biography", "bio"),
    external_url: text(item, "externalUrl", "external_url", "externalUrlShimmed"),
    profile_pic_url: text(item, "profilePicUrlHD", "profilePicUrl"),
    followers_count: number(item, "followersCount", "followers"),
    follows_count: number(item, "followsCount", "followingCount"),
    posts_count: number(item, "postsCount"),
    is_private: bool(item, "private", "isPrivate"),
    is_verified: bool(item, "verified", "isVerified"),
    is_business: bool(item, "isBusinessAccount", "is_business_account"),
    business_category: text(item, "businessCategoryName", "categoryName"),
    highlight_titles: highlightTitles(item),
  };
}

export function normalizePost(item) {
  const type = text(item, "type", "productType");
  return {
    username: cleanUsername(text(item, "ownerUsername", "username")),
    post_type: type,
    is_carousel: type === "Sidecar",
    url: text(item, "url", "displayUrl"),
    caption: text(item, "caption").slice(0, CAPTION_MAX),
    thumbnail_url: text(item, "displayUrl", "thumbnailUrl"),
    likes_count: number(item, "likesCount"),
    comments_count: number(item, "commentsCount"),
    posted_at: text(item, "timestamp", "takenAtTimestamp"),
  };
}

/** Motif de rejet, ou null si le profil respecte les critères obligatoires. */
export function checkHardCriteria(lead, options = {}) {
  const min = Number(options.min_followers ?? DEFAULT_MIN_FOLLOWERS);
  const max = Number(options.max_followers ?? DEFAULT_MAX_FOLLOWERS);
  const followers = Number(lead.followers_count || 0);
  if (lead.is_private) return "Compte privé";
  if (followers < min) return `Moins de ${min} abonnés`;
  if (followers > max) return `Plus de ${max} abonnés`;
  return null;
}

export function hasLinkService(lead) {
  const haystack = `${lead.external_url || ""} ${lead.biography || ""}`.toLowerCase();
  return LINK_SERVICES.some((service) => haystack.includes(service));
}

export function hasLinkHighlight(lead) {
  return (lead.highlight_titles || []).some((title) =>
    LINK_HIGHLIGHT_TITLES.includes(String(title).trim().toLowerCase())
  );
}

export function hasBioKeyword(lead) {
  const bio = String(lead.biography || "").toLowerCase();
  return BIO_KEYWORDS.some((keyword) => bio.includes(keyword));
}

function ageInDays(date) {
  if (!date) return null;
  const time = new Date(date).getTime();
  return Number.isNaN(time) ? null : (Date.now() - time) / DAY_MS;
}

export function scoreLead(lead, options = {}) {
  const reject = (reject_reason) => ({ score: 0, status: "rejected", reject_reason });

  const reason = checkHardCriteria(lead, options);
  if (reason) return reject(reason);

  const age = ageInDays(lead.last_post_at);
  if (options.active_only && (age === null || age > INACTIVE_DAYS)) {
    return reject("Compte inactif (>14 j)");
  }

  const linkHighlight = hasLinkHighlight(lead);
  let score = 0;
  if (hasLinkService(lead) || linkHighlight) score += POINTS.linkService;
  if (hasBioKeyword(lead)) score += POINTS.bioKeyword;
  if (age !== null && age <= RECENT_DAYS) score += POINTS.recentPost;
  if (linkHighlight) score += POINTS.linkHighlight;
  return { score, status: "kept", reject_reason: "" };
}

/** Seul le post le plus récent est gardé. */
export function selectPostsForUser(posts) {
  const [latest] = [...posts].sort(
    (a, b) => new Date(b.posted_at || 0) - new Date(a.posted_at || 0),
  );
  return { selected: latest ? [latest] : [], lastPostAt: latest?.posted_at || "" };
}
