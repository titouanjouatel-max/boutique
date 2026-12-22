/** Nom de compte sans espaces autour ni « @ » initial. */
export function cleanHandle(handle) {
  return String(handle || "").trim().replace(/^@/, "").trim();
}
