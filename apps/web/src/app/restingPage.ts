import { FRIENDS_PAGES, SERIES_PAGES, TAB_PAGES } from '@/shared/paths'

const RESTING_PAGES: ReadonlySet<string> = new Set([
  ...TAB_PAGES,
  ...SERIES_PAGES,
  ...FRIENDS_PAGES,
])

type OpenPage = {
  readonly location: Pick<Location, 'pathname'>
  readonly document: Pick<Document, 'querySelector'>
  readonly scrollY: number
}

export function isRestingPage({ location, document, scrollY }: OpenPage): boolean {
  return (
    RESTING_PAGES.has(location.pathname) &&
    scrollY <= 0 &&
    document.querySelector('dialog[open]') === null
  )
}
