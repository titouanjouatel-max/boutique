/** Copie de `list` où `source` prend la place de `target` (`null` si rien à déplacer). */
export function moveItem(list, source, target) {
  const from = list.indexOf(source);
  const to = list.indexOf(target);
  if (from === -1 || to === -1 || from === to) return null;
  const next = [...list];
  next.splice(from, 1);
  next.splice(to, 0, source);
  return next;
}
