import type { Page } from '@playwright/test'

export const watchNextMove = (page: Page, still: string) =>
  page.evaluate(async (name) => {
    let parts: string[] = []
    while (parts.length === 0) {
      await new Promise(requestAnimationFrame)
      parts = document
        .getAnimations()
        .map(({ effect }) => (effect instanceof KeyframeEffect ? (effect.pseudoElement ?? '') : ''))
        .filter((part) => part.startsWith('::view-transition'))
    }
    const shown = getComputedStyle(document.documentElement, `::view-transition-new(${name})`)
    return {
      isShown: shown.display !== 'none',
      movingParts: parts.filter((part) =>
        [`old(${name})`, `new(${name})`, 'current-tab'].some((moving) => part.includes(moving)),
      ),
    }
  }, still)
