import { act, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { useLeavingHeader } from './useLeavingHeader'

const HEADER_HEIGHT = 120

function Page() {
  const { headerRef, awayHeight, comeBack } = useLeavingHeader()
  return (
    <header ref={headerRef} data-away={awayHeight} onFocus={comeBack}>
      <button type="button">Sort</button>
      <input aria-label="Search" />
    </header>
  )
}

const awayHeight = () => screen.getByRole('banner').dataset.away

function scrollTo(place: number) {
  vi.stubGlobal('scrollY', place)
  fireEvent.scroll(window)
}

describe('useLeavingHeader', () => {
  beforeEach(() => {
    vi.stubGlobal('innerHeight', 800)
    vi.spyOn(document.documentElement, 'scrollHeight', 'get').mockReturnValue(3000)
    vi.spyOn(HTMLElement.prototype, 'offsetHeight', 'get').mockReturnValue(HEADER_HEIGHT)
    vi.stubGlobal('scrollY', 0)
    render(<Page />)
  })

  afterEach(() => {
    vi.unstubAllGlobals()
    vi.restoreAllMocks()
  })

  it('leaves when the page goes down, and comes back as soon as it goes up', () => {
    expect(awayHeight()).toBeUndefined()
    scrollTo(300)
    expect(awayHeight()).toBe(`${HEADER_HEIGHT}`)
    scrollTo(280)
    expect(awayHeight()).toBeUndefined()
  })

  it('does not mind the trembling of a finger', () => {
    scrollTo(300)
    scrollTo(298)
    expect(awayHeight()).toBe(`${HEADER_HEIGHT}`)
  })

  it('adds up small moves in the same direction', () => {
    scrollTo(300)
    scrollTo(298)
    scrollTo(296)
    scrollTo(294)
    expect(awayHeight()).toBeUndefined()
  })

  it('stays away when the end of the page bounces', () => {
    scrollTo(2260)
    scrollTo(2200)
    expect(awayHeight()).toBe(`${HEADER_HEIGHT}`)
  })

  it('stays while someone types in it', () => {
    act(() => screen.getByRole('textbox').focus())
    scrollTo(300)
    expect(awayHeight()).toBeUndefined()
    act(() => screen.getByRole('textbox').blur())
    scrollTo(400)
    expect(awayHeight()).toBe(`${HEADER_HEIGHT}`)
  })

  it('comes back when the keyboard reaches one of its buttons', () => {
    scrollTo(300)
    act(() => screen.getByRole('button').focus())
    expect(awayHeight()).toBeUndefined()
  })
})
