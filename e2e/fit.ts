import type { Page } from '@playwright/test'

export const findCutTexts = (page: Page) =>
  page.evaluate(() => {
    const scrollsSideways = (element: Element | null): boolean => {
      if (element === null) return false
      const { overflowX, touchAction } = getComputedStyle(element)
      const isMap = overflowX === 'clip' && touchAction === 'none'
      return (
        isMap || ['auto', 'scroll'].includes(overflowX) || scrollsSideways(element.parentElement)
      )
    }
    const isOnlyReadAloud = (element: Element | null): boolean =>
      element !== null &&
      (getComputedStyle(element).clipPath === 'inset(50%)' ||
        isOnlyReadAloud(element.parentElement))
    return [...document.querySelectorAll('body *')]
      .flatMap((element) => Array.from(element.childNodes))
      .filter((node) => node.nodeType === Node.TEXT_NODE)
      .filter(({ parentElement }) => parentElement?.checkVisibility({ visibilityProperty: true }))
      .filter(({ parentElement }) => !scrollsSideways(parentElement))
      .filter(({ parentElement }) => !isOnlyReadAloud(parentElement))
      .filter((text) => {
        const range = document.createRange()
        range.selectNodeContents(text)
        const { left, right, width, height } = range.getBoundingClientRect()
        const isPainted = width > 1 && height > 1
        return isPainted && (left < -1 || right > document.documentElement.clientWidth + 1)
      })
      .map(({ textContent }) => textContent)
  })

export const crashOf = (page: Page) =>
  page.getByText('Ça n’a pas marché. Recharge la page pour continuer.')

export const widthOf = (page: Page) => page.evaluate(() => document.documentElement.scrollWidth)
