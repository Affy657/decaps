import { PATHS } from '@/shared/paths'

const RESTING_PAGES: ReadonlySet<string> = new Set([
  PATHS.collection,
  PATHS.activity,
  PATHS.friends,
  PATHS.profile,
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
