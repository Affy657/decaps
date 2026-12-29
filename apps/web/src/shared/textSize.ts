import { isApplePhone } from './applePhone'

const FONT_OF_THE_PHONE = '-apple-system-body'
const USUAL_SIZE = 17
const LARGEST_SCALE = 2

function sizeChosenOnPhone(page: Document): number {
  const words = page.createElement('span')
  words.style.setProperty('font', FONT_OF_THE_PHONE)
  page.body.append(words)
  const { fontSize } = getComputedStyle(words)
  words.remove()
  return Number.parseFloat(fontSize)
}

export function followTextSize(page: Document): void {
  if (!isApplePhone() || !CSS.supports('font', FONT_OF_THE_PHONE)) return
  const follow = () => {
    const scale = Math.min(sizeChosenOnPhone(page) / USUAL_SIZE, LARGEST_SCALE)
    page.documentElement.style.fontSize = `${100 * scale}%`
  }
  follow()
  page.addEventListener('visibilitychange', follow)
}
