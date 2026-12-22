const order = (row) =>
  Number.isFinite(row.sort_order) ? row.sort_order : Number.MAX_SAFE_INTEGER;

/** Copie triée par `sort_order` croissant, puis par date de création. */
export function sortGroups(rows) {
  return [...rows].sort(
    (a, b) =>
      order(a) - order(b) ||
      String(a.created_date || "").localeCompare(String(b.created_date || ""))
  );
}
