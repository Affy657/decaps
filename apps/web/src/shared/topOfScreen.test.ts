import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import page from '../../index.html?raw'
import { amberAtTop, cameraAtTop, foamAtTop } from './topOfScreen'

type Notify = (target: Element, isIntersecting: boolean) => void

const barColors = () =>
  ['light', 'dark'].map((theme) =>
    document.querySelector(`meta[data-bar="${theme}"]`)?.getAttribute('content'),
  )

const BEER = ['#ffcb24', '#45200f']
const FOAM = ['#fff7e3', '#ebcf9c']

describe('the bar of the phone', () => {
  let move: Notify

  beforeEach(() => {
    document.head.innerHTML =
      '<meta name="theme-color" data-bar="light" content="#ffcb24" /><meta name="theme-color" data-bar="dark" content="#45200f" />'
    vi.stubGlobal(
      'IntersectionObserver',
      class {
        constructor(notify: (entries: unknown[]) => void) {
          move = (target, isIntersecting) => notify([{ target, isIntersecting }])
        }
        observe = () => undefined
        unobserve = () => undefined
      },
    )
  })

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('takes the color of what reaches the top, and the beer color once nothing does', () => {
    const header = document.createElement('header')
    const leave = foamAtTop(header)
    expect(barColors()).toEqual(BEER)
    move(header, true)
    expect(barColors()).toEqual(FOAM)
    move(header, false)
    expect(barColors()).toEqual(BEER)
    leave()
  })

  it('goes from one screen to the next without the color in between', () => {
    const first = document.createElement('header')
    const second = document.createElement('header')
    const leaveFirst = foamAtTop(first)
    move(first, true)
    leaveFirst()
    expect(barColors()).toEqual(FOAM)
    const leaveSecond = amberAtTop(second)
    move(second, true)
    expect(barColors()).toEqual(['#ffb02e', '#45200f'])
    leaveSecond()
    move(document.documentElement, true)
    expect(barColors()).toEqual(BEER)
  })

  it('waits for the place of the next screen when the page is measured before it', () => {
    const first = document.createElement('header')
    const second = document.createElement('header')
    const leaveFirst = foamAtTop(first)
    move(first, true)
    leaveFirst()
    const leaveSecond = foamAtTop(second)
    move(document.documentElement, true)
    expect(barColors()).toEqual(FOAM)
    move(second, true)
    expect(barColors()).toEqual(FOAM)
    leaveSecond()
    move(document.documentElement, true)
    expect(barColors()).toEqual(BEER)
  })

  it('stays dark over the camera, in both themes', () => {
    const camera = document.createElement('div')
    const leave = cameraAtTop(camera)
    move(camera, true)
    expect(barColors()).toEqual(['#2e1207', '#2e1207'])
    leave()
    move(document.documentElement, true)
  })

  it('leaves the page alone in a browser that cannot watch the top', () => {
    vi.stubGlobal('IntersectionObserver', undefined)
    expect(() => foamAtTop(document.createElement('header'))()).not.toThrow()
    expect(barColors()).toEqual(BEER)
  })

  it('starts with the colors of the page', () => {
    for (const color of BEER) expect(page).toContain(`content="${color}"`)
  })
})
