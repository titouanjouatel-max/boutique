import { ACTORS, startRun } from "./apify.js";

const DEFAULT_PER_SOURCE = 300;
/** Plafond d'abonnés par lancement, toutes sources confondues : chaque ligne est payante. */
export const MAX_FOLLOWERS_TOTAL = 5000;
/** Minimum accepté par l'outil Apify. */
const MIN_FOLLOWERS = 25;

export const usesFollowers = (campaign) => campaign.source_type === "followers";

/** Nombre maximum de profils à garder par compte source. */
export function perSourceLimit(campaign, sources = 1) {
  const wanted = Math.max(
    1,
    Math.floor(Number(campaign.max_following_per_handle || DEFAULT_PER_SOURCE)),
  );
  if (!usesFollowers(campaign)) return wanted;
  const share = Math.floor(MAX_FOLLOWERS_TOTAL / Math.max(1, sources));
  return Math.max(MIN_FOLLOWERS, Math.min(wanted, share));
}

/** Lance la recherche des abonnements ou des abonnés de ces comptes. */
export function startSources(campaign, usernames, options) {
  if (!usesFollowers(campaign)) return startRun(ACTORS.following, { usernames }, options);
  return startRun(
    ACTORS.followers,
    {
      Account: usernames,
      resultsLimit: perSourceLimit(campaign, usernames.length),
      dataToScrape: "Followers",
    },
    { ...options, memoryMbytes: 2048 },
  );
}

/** Compte source d'une ligne de résultat (`username` y est l'abonné, côté abonnés). */
export const sourceOf = (campaign, item) =>
  usesFollowers(campaign) ? item?.username_scrape : item?.username;
