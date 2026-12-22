const rank = (lead) => (Number.isFinite(lead.sort_order) ? lead.sort_order : Infinity);

/** Copie triée par `sort_order` croissant (absent = à la fin, tri stable). */
export function sortPipelineLeads(leads) {
  return [...leads].sort((a, b) => {
    const left = rank(a);
    const right = rank(b);
    return left === right ? 0 : left - right;
  });
}

/**
 * Ordre complet des ids de la colonne cible après un glisser-déposer,
 * juste même si la recherche masque des cartes (`visible` ⊂ `leads`).
 */
export function pipelineDropOrder(leads, visible, movedId, destination) {
  const columnIds = (list) =>
    sortPipelineLeads(
      list.filter((lead) => (lead.stage || "Nouveau") === destination.droppableId)
    )
      .map((lead) => lead.id)
      .filter((id) => id !== movedId);

  const all = columnIds(leads);
  const shown = columnIds(visible);
  const next = all.indexOf(shown[destination.index]);
  const previous = all.indexOf(shown[destination.index - 1]);

  let position = all.length;
  if (next !== -1) position = next;
  else if (previous !== -1) position = previous + 1;
  all.splice(position, 0, movedId);
  return all;
}
