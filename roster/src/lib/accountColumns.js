import { parseTag } from "@/lib/tags";

export const DEFAULT_ACCOUNT_COLUMNS = ["Status", "Link", "Notes"];

export const DEFAULT_COLUMN_TYPES = { Status: "status", Link: "link", Notes: "text" };

export const DEFAULT_STATUS_OPTIONS = [
  { id: "asked", label: "Asked", color: "amber" },
  { id: "cut", label: "Cut", color: "blue" },
  { id: "done", label: "Done", color: "green" },
  { id: "cta-not-done", label: "CTA Not Done", color: "orange" },
  { id: "cta-private", label: "CTA Done - Private", color: "blue" },
  { id: "banned", label: "Banned", color: "red" },
];

export const ACCOUNT_NAME_COLUMN = "Accounts";

// Présent dans `columns` quand la colonne du nom est masquée.
const NAME_HIDDEN = "__accounts_hidden";

export function accountColumns(group) {
  return [...new Set(group.columns ?? DEFAULT_ACCOUNT_COLUMNS)].filter((c) => c !== NAME_HIDDEN);
}

export function accountNameVisible(group) {
  return !(group.columns || []).includes(NAME_HIDDEN);
}

export function accountNameColumns(group, visible) {
  return visible ? accountColumns(group) : [...accountColumns(group), NAME_HIDDEN];
}

export function accountColumnType(group, col) {
  return group.column_types?.[col] || DEFAULT_COLUMN_TYPES[col] || "text";
}

/** Valeur d'une colonne « lien » : JSON `{ url, text }`, ou texte simple hérité. */
export function readAccountLink(value) {
  if (String(value || "").startsWith('{"url":')) {
    try {
      const { url, text = "" } = JSON.parse(value);
      return { url, text };
    } catch {
      // JSON invalide : traité comme du texte simple.
    }
  }
  const { label } = parseTag(value || "");
  return { url: label, text: label };
}

/** URL http(s) normalisée, ou `null` si la valeur n'est pas un lien web valide. */
export function accountLinkHref(value) {
  const raw = String(value || "").trim();
  const hasHttp = /^https?:\/\//i.test(raw);
  if (!raw || (/^[a-z][a-z\d+.-]*:/i.test(raw) && !hasHttp)) return null;
  try {
    const url = new URL(hasHttp ? raw : `https://${raw}`);
    const valid = ["http:", "https:"].includes(url.protocol) && url.hostname.includes(".");
    return valid ? url.href : null;
  } catch {
    return null;
  }
}
