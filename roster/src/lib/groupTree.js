/** Ids d'une catégorie et de toute sa descendance (elle-même en premier). */
export function descendantIds(rootId, groups) {
  const ids = [rootId];
  for (let i = 0; i < ids.length; i += 1) {
    groups.forEach((g) => {
      if (g.parent_id === ids[i] && !ids.includes(g.id)) ids.push(g.id);
    });
  }
  return ids;
}
