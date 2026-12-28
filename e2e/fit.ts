import type { Page } from '@playwright/test'

export const findCutTexts = (page: Page) =>
  page.evaluate(() => {
    const scrollsSideways = (element: Element | null): boolean =>
      element !== null &&
      (['auto', 'scroll'].includes(getComputedStyle(element).overflowX) ||
        scrollsSideways(element.parentElement))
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

export const widthOf = (page: Page) => page.evaluate(() => document.documentElement.scrollWidth)
