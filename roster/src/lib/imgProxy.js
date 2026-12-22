const PROXY = "images.weserv.nl";

/** Instagram bloque l'affichage direct de ses images : elles passent par un proxy. */
export function proxyImage(url, size = 320) {
  if (!url) return "";
  if (url.includes(PROXY)) return url;
  const target = encodeURIComponent(url.replace(/^https?:\/\//, ""));
  return `https://${PROXY}/?url=${target}&w=${size}&h=${size}&fit=cover`;
}
