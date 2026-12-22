import { descendantIds } from "@/lib/groupTree";

/** `{ [colonne]: valeurs brutes distinctes non vides }` de tous les comptes fournis. */
export function buildSuggestions(columns = [], accounts = []) {
  return Object.fromEntries(
    columns.map((column) => [
      column,
      [...new Set(accounts.map((a) => a.custom_fields?.[column]).filter(Boolean))],
    ])
  );
}

/** Ids des comptes d'une catégorie et de tous ses descendants. */
export function deepAccountIds(groupId, groups = [], accounts = []) {
  const ids = new Set(descendantIds(groupId, groups));
  return accounts.filter((a) => ids.has(a.group_id)).map((a) => a.id);
}
