export async function downloadTogether(
  cache: Pick<Cache, 'match' | 'add'>,
  urls: readonly string[],
): Promise<void> {
  await Promise.allSettled(
    urls.map(async (url) => {
      const kept = await cache.match(url)
      if (kept === undefined) await cache.add(url)
    }),
  )
}
