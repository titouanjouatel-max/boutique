/** `{ [colonne]: valeurs brutes distinctes non vides }` de tous les comptes fournis. */
export function buildSuggestions(columns = [], accounts = []) {
  return Object.fromEntries(
    columns.map((column) => [
      column,
      [...new Set(accounts.map((a) => a.custom_fields?.[column]).filter(Boolean))],
    ])
  );
}
