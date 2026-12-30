import { act, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { axe } from 'vitest-axe'
import { animationsLast, startAnimation } from '@/shared/test/animation'
import { countsIn, runningIn } from '@/shared/test/counting'
import { CountingNumber } from './CountingNumber'

const beers = (count: number) => `${count} bières`

const show = (from: number, to: number) =>
  render(<CountingNumber from={from} to={to} write={beers} />)

const wait = (duration: number) => {
  act(() => {
    vi.advanceTimersByTime(duration)
  })
}

describe('CountingNumber', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    animationsLast('1s')
  })

  afterEach(() => {
    vi.useRealTimers()
    vi.restoreAllMocks()
  })

  it('counts up fast, slows down, then only leaves the number', () => {
    const { container } = show(0, 100)
    expect(countsIn(container)).toEqual(['0 bières'])

    startAnimation(runningIn(container))
    wait(516)
    const [half = ''] = countsIn(container)
    expect(Number.parseInt(half, 10)).toBeGreaterThan(80)
    expect(Number.parseInt(half, 10)).toBeLessThan(95)

    wait(516)
    expect(container.innerHTML).toBe('100 bières')
  })

  it('waits for its turn', () => {
    const { container } = show(47, 48)
    wait(2000)
    expect(countsIn(container)).toEqual(['47 bières'])
  })

  it('stops with its screen', () => {
    const { container, unmount } = show(0, 100)
    startAnimation(runningIn(container))
    wait(100)
    unmount()
    expect(vi.getTimerCount()).toBe(0)
  })

  it('stays still when nothing changes', () => {
    expect(show(48, 48).container.innerHTML).toBe('48 bières')
  })
})

describe('the voice of CountingNumber', () => {
  it('says only the number it reaches', async () => {
    const { container } = render(
      <button type="button">
        <CountingNumber from={47} to={48} write={beers} />
      </button>,
    )
    expect(screen.getByRole('button', { name: '48 bières' })).toBeVisible()
    expect(await axe(container)).toHaveNoViolations()
  })
})
