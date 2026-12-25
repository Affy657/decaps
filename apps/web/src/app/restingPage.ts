import { PATHS } from '@/shared/paths'

const RESTING_PAGES: ReadonlySet<string> = new Set([
  PATHS.collection,
  PATHS.activity,
  PATHS.friends,
  PATHS.profile,
])

export function isRestingPage(pathname: string, page: Pick<Document, 'querySelector'>): boolean {
  return RESTING_PAGES.has(pathname) && page.querySelector('dialog[open]') === null
}
