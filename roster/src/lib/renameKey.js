/** Copie d'un objet avec la clé `from` renommée en `to` (inchangé si absente). */
export function renameKey(object, from, to) {
  if (!object || !(from in object)) return object || {};
  return Object.fromEntries(
    Object.entries(object).map(([key, value]) => [key === from ? to : key, value])
  );
}
