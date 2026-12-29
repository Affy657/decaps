import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { followTextSize } from './textSize'

const IPHONE = 'Mozilla/5.0 (iPhone; CPU iPhone OS 26_1 like Mac OS X) Version/26.1 Safari/604.1'
const APPLE_FONT = '-apple-system-body'
const root = document.documentElement

function chooseTextSize(size: string) {
  const readStyle = window.getComputedStyle.bind(window)
  vi.spyOn(window, 'getComputedStyle').mockImplementation((element) =>
    element.isConnected && element !== root
      ? Object.assign(document.createElement('i').style, { fontSize: size })
      : readStyle(element),
  )
}

const knowAppleFont = (isKnown: boolean) =>
  vi.stubGlobal('CSS', { supports: (_: string, font: string) => isKnown && font === APPLE_FONT })

const comeBack = () => document.dispatchEvent(new Event('visibilitychange'))

beforeEach(() => knowAppleFont(true))

afterEach(() => {
  vi.unstubAllGlobals()
  root.removeAttribute('style')
  vi.restoreAllMocks()
})

describe('followTextSize', () => {
  it.each([
    ['the usual size', '17px', '100%'],
    ['a larger text', '21.25px', '125%'],
    ['a smaller text', '14.875px', '87.5%'],
    ['twice as large at most', '53px', '200%'],
  ])('gives %s of an iPhone to the app', (_, chosen, expected) => {
    vi.spyOn(navigator, 'userAgent', 'get').mockReturnValue(IPHONE)
    chooseTextSize(chosen)
    followTextSize(document)
    expect(root.style.fontSize).toBe(expected)
  })

  it('follows a change made while the app was open', () => {
    vi.spyOn(navigator, 'userAgent', 'get').mockReturnValue(IPHONE)
    chooseTextSize('17px')
    followTextSize(document)
    vi.mocked(window.getComputedStyle).mockRestore()
    chooseTextSize('34px')
    comeBack()
    expect(root.style.fontSize).toBe('200%')
  })

  it('leaves the other phones alone, their browser does it', () => {
    chooseTextSize('34px')
    followTextSize(document)
    expect(root.style.fontSize).toBe('')
  })

  it('leaves the size alone when the browser does not know the font of the phone', () => {
    vi.spyOn(navigator, 'userAgent', 'get').mockReturnValue(IPHONE)
    knowAppleFont(false)
    followTextSize(document)
    expect(root.style.fontSize).toBe('')
  })

  it('leaves nothing in the page', () => {
    vi.spyOn(navigator, 'userAgent', 'get').mockReturnValue(IPHONE)
    const before = document.body.childElementCount
    followTextSize(document)
    expect(document.body.childElementCount).toBe(before)
  })
})
