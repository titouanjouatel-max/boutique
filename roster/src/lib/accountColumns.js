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

/** Libellé lisible d'une valeur brute : tag, lien ou texte. */
export function valueLabel(raw) {
  const { url, text } = readAccountLink(raw);
  return text || url;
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

/** Options d'une colonne « statut », complétées des libellés déjà saisis dans la catégorie. */
export function accountStatusOptions(group, accounts = [], column = "Status") {
  const saved = group.status_options_by_column?.[column];
  if (Array.isArray(saved)) return saved;
  if (column === "Status" && Array.isArray(group.status_options)) return group.status_options;

  const options = column === "Status" ? [...DEFAULT_STATUS_OPTIONS] : [];
  accounts
    .filter((a) => a.group_id === group.id && a.custom_fields?.[column])
    .forEach((a) => {
      const { label, color } = parseTag(a.custom_fields[column]);
      if (label && !options.some((o) => o.label === label)) {
        options.push({ id: `legacy-${label}`, label, color });
      }
    });
  return options;
}
