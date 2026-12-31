import { userAgent } from './userAgent'

export function isApplePhone(): boolean {
  const browser = userAgent()
  return (
    /iPhone|iPad/.test(browser) || (browser.includes('Macintosh') && navigator.maxTouchPoints > 1)
  )
}
