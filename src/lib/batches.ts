const PARALLEL_REQUESTS = 10;

/** Traite la liste par petits groupes et renvoie les éléments réussis. Les erreurs sont écrites dans les logs. */
export async function inBatches<T>(items: T[], run: (item: T) => Promise<unknown>): Promise<T[]> {
  const succeeded: T[] = [];
  for (let i = 0; i < items.length; i += PARALLEL_REQUESTS) {
    const batch = items.slice(i, i + PARALLEL_REQUESTS);
    const results = await Promise.allSettled(batch.map(run));
    results.forEach((result, index) => {
      if (result.status === "fulfilled") succeeded.push(batch[index]);
      else console.error(result.reason);
    });
  }
  return succeeded;
}
