const AROUND_THE_SCREEN = { rootMargin: '150% 0px' }

type Watched = { readonly name: string; readonly onNear: () => void }

const watchedItems = new WeakMap<Element, Watched>()
const nearNames = new Set<string>()
let watcher: IntersectionObserver | undefined

function follow(entries: readonly IntersectionObserverEntry[]): void {
  for (const { target, isIntersecting } of entries) {
    const watched = watchedItems.get(target)
    if (watched === undefined) continue
    if (isIntersecting) {
      nearNames.add(watched.name)
      watched.onNear()
    } else {
      nearNames.delete(watched.name)
    }
  }
}

const canWatch = () => typeof IntersectionObserver !== 'undefined'

export const wasNear = (name: string): boolean => !canWatch() || nearNames.has(name)

export function watchNearby(item: Element, name: string, onNear: () => void): () => void {
  if (!canWatch()) return () => undefined
  watcher ??= new IntersectionObserver(follow, AROUND_THE_SCREEN)
  const used = watcher
  watchedItems.set(item, { name, onNear })
  used.observe(item)
  return () => {
    used.unobserve(item)
    watchedItems.delete(item)
  }
}
