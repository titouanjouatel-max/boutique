/** Adresse utilisable dans un lien, ou null si elle n'est pas en http(s). */
export function safeHref(raw) {
  if (!raw) return null;
  try {
    const url = new URL(String(raw), window.location.origin);
    return ["http:", "https:"].includes(url.protocol) ? url.href : null;
  } catch {
    return null;
  }
}
