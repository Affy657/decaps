import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { chooseTheme, colorBrowserBars, shownThemeChoice } from './theme'

const barMedia = (theme: string) =>
  document.querySelector(`meta[data-bar="${theme}"]`)?.getAttribute('media')

describe('the theme', () => {
  beforeEach(() => {
    document.head.innerHTML =
      '<meta name="theme-color" data-bar="light" /><meta name="theme-color" data-bar="dark" />'
  })

  afterEach(() => {
    vi.restoreAllMocks()
    chooseTheme('phone')
  })

  it('follows the phone until the member chooses', () => {
    expect(shownThemeChoice()).toBe('phone')
    colorBrowserBars('phone')
    expect(barMedia('light')).toBe('(prefers-color-scheme: light)')
    expect(barMedia('dark')).toBe('(prefers-color-scheme: dark)')
  })

  it.each([
    { theme: 'light', other: 'dark' },
    { theme: 'dark', other: 'light' },
  ] as const)('shows and keeps the $theme theme, browser bars included', ({ theme, other }) => {
    chooseTheme(theme)
    expect(shownThemeChoice()).toBe(theme)
    expect(document.documentElement).toHaveAttribute('data-theme', theme)
    expect(localStorage.getItem('theme')).toBe(theme)
    expect(barMedia(theme)).toBe('all')
    expect(barMedia(other)).toBe('not all')
  })

  it('goes back to the theme of the phone', () => {
    chooseTheme('dark')
    chooseTheme('phone')
    expect(shownThemeChoice()).toBe('phone')
    expect(document.documentElement).not.toHaveAttribute('data-theme')
    expect(localStorage.getItem('theme')).toBeNull()
    expect(barMedia('dark')).toBe('(prefers-color-scheme: dark)')
  })

  it('still changes on a phone that refuses to keep the choice', () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new DOMException('Refused', 'SecurityError')
    })
    chooseTheme('dark')
    expect(shownThemeChoice()).toBe('dark')
  })

  it('ignores a kept theme that it does not know', () => {
    document.documentElement.dataset.theme = 'pink'
    expect(shownThemeChoice()).toBe('phone')
  })
})
