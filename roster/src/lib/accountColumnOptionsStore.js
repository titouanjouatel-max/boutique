import { base44 } from "@/api/base44Client";

const PAGE = 500;

/** Lit toutes les lignes d'une requête, par pages de 500. */
export async function listAll(entity, query) {
  const rows = [];
  let page;
  do {
    page = await entity.filter(query, "id", PAGE, rows.length);
    rows.push(...page);
  } while (page.length === PAGE);
  return rows;
}

/** Écrit par lots de 500 ; `onBatch` est appelé après chaque lot. */
export async function bulkUpdateAll(entity, updates, onBatch) {
  for (let i = 0; i < updates.length; i += PAGE) {
    const batch = updates.slice(i, i + PAGE);
    await entity.bulkUpdate(batch);
    onBatch?.(batch);
  }
}

export async function saveColumnOptions(teamId, column, options) {
  const { AccountColumnOptions } = base44.entities;
  const rows = await AccountColumnOptions.filter(
    { team_id: teamId, column_name: column },
    "-updated_date",
    PAGE
  );
  if (rows.length) {
    await AccountColumnOptions.bulkUpdate(rows.map(({ id }) => ({ id, options })));
  } else {
    await AccountColumnOptions.create({ team_id: teamId, column_name: column, options });
  }
}
