import { forget, keep } from './storage'

const THEMES = ['light', 'dark'] as const
type Theme = (typeof THEMES)[number]

export type ThemeChoice = Theme | 'phone'
export const THEME_CHOICES: readonly ThemeChoice[] = ['phone', ...THEMES]

const KEPT_CHOICE = 'theme'

export function shownThemeChoice(): ThemeChoice {
  const shown = document.documentElement.dataset.theme
  return THEMES.find((theme) => theme === shown) ?? 'phone'
}

function barMedia(theme: Theme, choice: ThemeChoice): string {
  if (choice === 'phone') return `(prefers-color-scheme: ${theme})`
  return choice === theme ? 'all' : 'not all'
}

export function colorBrowserBars(choice: ThemeChoice): void {
  for (const theme of THEMES) {
    document
      .querySelector(`meta[name="theme-color"][data-bar="${theme}"]`)
      ?.setAttribute('media', barMedia(theme, choice))
  }
}

export function chooseTheme(choice: ThemeChoice): void {
  if (choice === 'phone') {
    forget(KEPT_CHOICE)
    delete document.documentElement.dataset.theme
  } else {
    keep(KEPT_CHOICE, choice)
    document.documentElement.dataset.theme = choice
  }
  colorBrowserBars(choice)
}
