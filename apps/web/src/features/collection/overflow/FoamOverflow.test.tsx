import { act, createEvent, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { axe } from 'vitest-axe'
import { startSimulation, stopSimulation } from '@/shared/simulation/simulation'
import { withApp } from '@/shared/test/withApp'
import { FoamOverflow } from './FoamOverflow'

const TOO_HARD = 400
const GENTLE = 120

const open = () =>
  render(
    withApp(
      <main>
        <FoamOverflow>
          <h1>7 bières</h1>
          <dialog open>Filtres</dialog>
        </FoamOverflow>
      </main>,
    ),
  )

const touchAt = (x: number, y: number) => ({ touches: [{ clientX: x, clientY: y }] })

function drag(target: Element, { down = 0, right = 0 }) {
  fireEvent.touchStart(target, touchAt(100, 100))
  const move = createEvent.touchMove(target, touchAt(100 + right, 100 + down))
  fireEvent(target, move)
  return move
}

const beers = () => screen.getByText('7 bières')
const word = () => screen.queryByRole('heading', { name: 'Doucement, ça mousse !' })
const wait = (ms: number) =>
  act(() => {
    vi.advanceTimersByTime(ms)
  })

describe('FoamOverflow', () => {
  beforeEach(() => vi.useFakeTimers())

  afterEach(() => {
    vi.useRealTimers()
    vi.restoreAllMocks()
    vi.unstubAllGlobals()
    stopSimulation()
  })

  it('overflows when the page is pulled too hard, then drains by itself', () => {
    open()
    drag(beers(), { down: TOO_HARD })
    expect(word()).toBeInTheDocument()
    expect(beers().closest('[inert]')).not.toBeNull()
    wait(5000)
    expect(word()).not.toBeInTheDocument()
    expect(beers().closest('[inert]')).toBeNull()
  })

  it('stays calm after a gentle pull', () => {
    open()
    const move = drag(beers(), { down: GENTLE })
    expect(move.defaultPrevented).toBe(true)
    fireEvent.touchEnd(beers())
    expect(word()).not.toBeInTheDocument()
  })

  it.each([
    ['up', { down: -TOO_HARD }],
    ['sideways', { down: 100, right: TOO_HARD }],
  ])('leaves the phone alone when the finger goes %s', (_, way) => {
    open()
    expect(drag(beers(), way).defaultPrevented).toBe(false)
    expect(word()).not.toBeInTheDocument()
  })

  it('leaves the phone alone in the middle of the page', () => {
    open()
    vi.stubGlobal('scrollY', 40)
    expect(drag(beers(), { down: TOO_HARD }).defaultPrevented).toBe(false)
    expect(word()).not.toBeInTheDocument()
  })

  it('leaves the phone alone in a sheet', () => {
    open()
    expect(drag(screen.getByText('Filtres'), { down: TOO_HARD }).defaultPrevented).toBe(false)
    expect(word()).not.toBeInTheDocument()
  })

  it('leaves two fingers zoom', () => {
    open()
    fireEvent.touchStart(beers(), {
      touches: [
        { clientX: 0, clientY: 0 },
        { clientX: 50, clientY: 50 },
      ],
    })
    fireEvent.touchMove(beers(), touchAt(0, TOO_HARD))
    expect(word()).not.toBeInTheDocument()
  })

  it('overflows by itself in its test case', () => {
    startSimulation({ path: '/app/collection', isOverflowing: true })
    open()
    expect(word()).not.toBeInTheDocument()
    wait(1000)
    expect(word()).toBeInTheDocument()
  })

  it('has no accessibility violation once full', async () => {
    const { container } = open()
    drag(beers(), { down: TOO_HARD })
    vi.useRealTimers()
    expect(await axe(container)).toHaveNoViolations()
  })
})
