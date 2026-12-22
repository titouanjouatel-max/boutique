/** Traite `items` par tranches de `batchSize` en parallèle ; résultats dans l'ordre. */
export async function mapInBatches(items, batchSize, mapper) {
  const results = [];
  for (let start = 0; start < items.length; start += batchSize) {
    const batch = items.slice(start, start + batchSize);
    results.push(...(await Promise.all(batch.map((item, i) => mapper(item, start + i)))));
  }
  return results;
}
