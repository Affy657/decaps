import { useEffect, useRef } from 'react'
import { useLocation, useMatches } from 'react-router'
import type { Texts } from '@/shared/i18n/texts'
import { useTexts } from '@/shared/i18n/useTexts'
import { FRIENDS_PAGES, SERIES_PAGES } from '@/shared/paths'

export type NamedScreen = {
  readonly title: (texts: Texts) => string
}

function isNamed(handle: unknown): handle is NamedScreen {
  return typeof handle === 'object' && handle !== null && 'title' in handle
}

function useWindowTitle(): void {
  const texts = useTexts()
  const screen = useMatches().at(-1)?.handle
  const { appName } = texts.common
  const title = isNamed(screen) ? `${screen.title(texts)} | ${appName}` : appName

  useEffect(() => {
    document.title = title
  }, [title])
}

const SECTIONS: readonly (readonly string[])[] = [SERIES_PAGES, FRIENDS_PAGES]
const OPEN_SECTION = 'main nav [aria-current="page"]'

const shareTheirTitle = (left: string, opened: string) =>
  SECTIONS.some((pages) => pages.includes(left) && pages.includes(opened))

function useFocusOnNewScreen(): void {
  const { pathname } = useLocation()
  const shown = useRef(pathname)

  useEffect(() => {
    if (shown.current === pathname) return
    const target = shareTheirTitle(shown.current, pathname) ? OPEN_SECTION : 'h1'
    shown.current = pathname
    if (document.activeElement === document.body) {
      document.querySelector<HTMLElement>(target)?.focus({ preventScroll: true })
    }
  }, [pathname])
}

export function useScreenChange(): void {
  useWindowTitle()
  useFocusOnNewScreen()
}
