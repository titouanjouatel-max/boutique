const STRIPPED_PARAMS = [
  "access_token",
  "clear_access_token",
  "app_id",
  "app_base_url",
  "functions_version",
  "from_url",
];

/** Destination après connexion, limitée à l'origine courante (anti open-redirect). */
export function safeReturnTo() {
  try {
    const raw = new URLSearchParams(window.location.search).get("returnTo");
    if (!raw) return "/";
    const url = new URL(raw, window.location.origin);
    if (url.origin !== window.location.origin) return "/";
    STRIPPED_PARAMS.forEach((name) => url.searchParams.delete(name));
    const path = url.pathname + url.search;
    if (!path.startsWith("/") || path.startsWith("//") || path.includes("\\")) return "/";
    return path;
  } catch {
    return "/";
  }
}
