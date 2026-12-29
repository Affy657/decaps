type BarColors = { readonly light: string; readonly dark: string }

const BEER: BarColors = { light: '#ffcb24', dark: '#45200f' }
const FOAM: BarColors = { light: '#fff7e3', dark: '#ebcf9c' }
const AMBER: BarColors = { light: '#ffb02e', dark: '#45200f' }
const CAMERA: BarColors = { light: '#2e1207', dark: '#2e1207' }

const TOP_LINE = { rootMargin: '0px 0px -99% 0px' }

const colorsOf = new WeakMap<Element, BarColors>()
const atTop = new Set<Element>()
const unmeasured = new Set<Element>()
let watcher: IntersectionObserver | undefined

function colorBar(): void {
  const last = [...atTop].at(-1)
  const colors = (last && colorsOf.get(last)) ?? BEER
  for (const theme of ['light', 'dark'] as const) {
    document
      .querySelector(`meta[name="theme-color"][data-bar="${theme}"]`)
      ?.setAttribute('content', colors[theme])
  }
}

function follow(entries: readonly IntersectionObserverEntry[]): void {
  for (const { target, isIntersecting } of entries) {
    unmeasured.delete(target)
    if (!colorsOf.has(target)) watcher?.unobserve(target)
    else if (isIntersecting) atTop.add(target)
    else atTop.delete(target)
  }
  if (unmeasured.size === 0) colorBar()
}

function continuedByTheBar(colors: BarColors) {
  return (surface: Element | null) => {
    if (surface === null || typeof IntersectionObserver === 'undefined') return () => undefined
    watcher ??= new IntersectionObserver(follow, TOP_LINE)
    const used = watcher
    colorsOf.set(surface, colors)
    unmeasured.add(surface)
    used.observe(surface)
    return () => {
      used.unobserve(surface)
      unmeasured.delete(surface)
      if (atTop.delete(surface)) used.observe(document.documentElement)
    }
  }
}

export const foamAtTop = continuedByTheBar(FOAM)
export const amberAtTop = continuedByTheBar(AMBER)
export const cameraAtTop = continuedByTheBar(CAMERA)
