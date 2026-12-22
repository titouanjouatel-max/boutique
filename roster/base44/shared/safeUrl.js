const PRIVATE_NAMES = /^(localhost|.*\.local|.*\.internal|metadata(\.google\.internal)?)$/i;

function isPrivateIpv4(host) {
  const match = host.match(/^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/);
  if (!match) return false;
  const a = Number(match[1]);
  const b = Number(match[2]);
  return (
    a === 10 ||
    a === 127 ||
    a === 0 ||
    (a === 169 && b === 254) ||
    (a === 172 && b >= 16 && b <= 31) ||
    (a === 192 && b === 168) ||
    (a === 100 && b >= 64 && b <= 127)
  );
}

/** Anti-SSRF : uniquement des URL http(s) vers un hôte public. */
export function isSafeHttpUrl(raw) {
  let url;
  try {
    url = new URL(String(raw));
  } catch {
    return false;
  }
  if (url.protocol !== "http:" && url.protocol !== "https:") return false;

  // Un point final (« localhost. ») désigne le même hôte.
  const host = url.hostname.replace(/^\[|\]$/g, "").replace(/\.$/, "").toLowerCase();
  if (!host || !host.includes(".")) return false;
  if (PRIVATE_NAMES.test(host)) return false;
  if (host.startsWith("::") || /^f[cd][0-9a-f]*:/.test(host)) return false;
  return !isPrivateIpv4(host);
}
