import { vi } from 'vitest'

type FakeCache = Map<string, string>

const openedCache = (kept: FakeCache) => ({
  keys: () => Promise.resolve(Array.from(kept.keys(), (url) => ({ url }))),
  match: (request: { readonly url: string }) =>
    Promise.resolve(kept.has(request.url) ? new Response(kept.get(request.url)) : undefined),
  put: async (address: string, answer: Response) => {
    const { href } = new URL(address, location.origin)
    kept.set(href, await answer.text())
  },
  delete: (request: string | { readonly url: string }) => {
    const address = typeof request === 'string' ? request : request.url
    return Promise.resolve(kept.delete(new URL(address, location.origin).href))
  },
})

export function stubCaches(): () => Promise<readonly string[]> {
  const caches = new Map<string, FakeCache>()
  vi.stubGlobal('caches', {
    open: (name: string) => {
      const kept: FakeCache = caches.get(name) ?? new Map<string, string>()
      caches.set(name, kept)
      return Promise.resolve(openedCache(kept))
    },
    delete: (name: string) => Promise.resolve(caches.delete(name)),
  })
  return () => Promise.resolve([...caches.values()].flatMap((kept) => Array.from(kept.keys())))
}
