import { expect, type Page } from '@playwright/test'
import { source, type AxeResults, type RunOptions } from 'axe-core'

declare global {
  interface Window {
    readonly axe: { readonly run: (options: RunOptions) => Promise<AxeResults> }
  }
}

const AXE_OPTIONS: RunOptions = {
  resultTypes: ['violations'],
  rules: {
    'color-contrast': { enabled: false },
    'label-content-name-mismatch': { enabled: false },
  },
}
const SETTLING_MS = 500
export const SHEET_IN_FRONT = 'dialog:modal:not(:has(~ dialog:modal), :has(dialog:modal))'
const CONTROLS = 'a[href], button, input, select, textarea, [tabindex="0"]'
const STILL = '*, *::before, *::after { animation: none !important; transition: none !important; }'

export async function findAxeFaults(page: Page): Promise<readonly string[]> {
  await page.addScriptTag({ content: source })
  return page.evaluate(async (options) => {
    const { violations } = await window.axe.run(options)
    return violations.flatMap(({ id, nodes }) => nodes.map(({ html }) => `${id}: ${html}`))
  }, AXE_OPTIONS)
}

export async function findControlsWithoutFocusRing(page: Page): Promise<readonly string[]> {
  await page.addStyleTag({ content: STILL })
  await page.keyboard.press('Tab')
  const selectors = { controls: CONTROLS, sheet: SHEET_IN_FRONT }
  return page.evaluate(({ controls, sheet }) => {
    const front = document.querySelector(sheet) ?? document
    return [...front.querySelectorAll<HTMLElement>(controls)]
      .filter(
        (control) =>
          control.tabIndex >= 0 &&
          !control.matches(':disabled') &&
          control.closest('[inert]') === null &&
          control.checkVisibility({ visibilityProperty: true }),
      )
      .filter((control) => {
        const { parentElement: parent } = control
        const drawn = [control, ...control.querySelectorAll('*'), ...(parent?.children ?? [])]
        const around = [parent, parent?.parentElement].filter(
          (element) => element instanceof Element,
        )
        const look = () =>
          [...drawn, ...around]
            .map((element) => getComputedStyle(element))
            .map(({ boxShadow, outline }) => `${boxShadow} ${outline}`)
            .join('; ')
        control.focus({ preventScroll: true })
        const focused = look()
        control.blur()
        return look() === focused
      })
      .map((control) => control.getAttribute('aria-label') ?? control.textContent)
  }, selectors)
}

const isFocusCovered = (page: Page) =>
  page.evaluate(() => {
    const { activeElement: focused } = document
    if (focused === null || focused === document.body) return false
    const { left, top, width, height } = focused.getBoundingClientRect()
    const middle = document.elementFromPoint(left + width / 2, top + height / 2)
    return focused.parentElement?.contains(middle) !== true
  })

const nameOfFocus = (page: Page) =>
  page.evaluate(
    () => document.activeElement?.getAttribute('aria-label') ?? document.activeElement?.textContent,
  )

export async function findCoveredStops(page: Page, key: string, presses: number) {
  const covered: (string | null | undefined)[] = []
  for (let press = 0; press < presses; press += 1) {
    await page.keyboard.press(key)
    const isClear = await expect
      .poll(() => isFocusCovered(page), { timeout: SETTLING_MS })
      .toBe(false)
      .then(() => true)
      .catch(() => false)
    if (!isClear) covered.push(await nameOfFocus(page))
  }
  return covered
}
