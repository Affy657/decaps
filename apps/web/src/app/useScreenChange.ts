import { useEffect, useRef } from 'react'
import { useLocation, useMatches } from 'react-router'
import type { Texts } from '@/shared/i18n/texts'
import { useTexts } from '@/shared/i18n/useTexts'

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

function useFocusOnNewScreen(): void {
  const { pathname } = useLocation()
  const shown = useRef(pathname)

  useEffect(() => {
    if (shown.current === pathname) return
    shown.current = pathname
    if (document.activeElement === document.body) {
      document.querySelector<HTMLElement>('h1')?.focus({ preventScroll: true })
    }
  }, [pathname])
}

export function useScreenChange(): void {
  useWindowTitle()
  useFocusOnNewScreen()
}
