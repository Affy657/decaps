import { render } from '@testing-library/react'
import { StrictMode } from 'react'
import { afterEach, describe, expect, it } from 'vitest'
import { countsIn } from '@/shared/test/counting'
import { keepShownNumber, readShownNumber } from '../../shownNumbers'
import { RisingNumber } from './RisingNumber'

const isCounting = (container: HTMLElement) => countsIn(container).length > 0

const show = (value: number, isRank = false) =>
  render(
    <StrictMode>
      <RisingNumber name="beers" value={value} write={String} isRank={isRank} />
    </StrictMode>,
  )

describe('RisingNumber', () => {
  afterEach(() => localStorage.clear())

  it('stays still the first time, and remembers the number', () => {
    const { container } = show(47)
    expect(isCounting(container)).toBe(false)
    expect(readShownNumber('beers')).toBe(47)
  })

  it('counts when the number went up since the last time', () => {
    keepShownNumber('beers', 47)
    expect(isCounting(show(48).container)).toBe(true)
    expect(readShownNumber('beers')).toBe(48)
  })

  it('counts once', () => {
    keepShownNumber('beers', 47)
    show(48).unmount()
    expect(isCounting(show(48).container)).toBe(false)
  })

  it('counts when the number goes up on the screen', () => {
    const { container, rerender } = render(<RisingNumber name="beers" value={47} write={String} />)
    rerender(<RisingNumber name="beers" value={48} write={String} />)
    expect(isCounting(container)).toBe(true)
  })

  it('stays still when the number goes down', () => {
    keepShownNumber('beers', 47)
    expect(isCounting(show(46).container)).toBe(false)
    expect(readShownNumber('beers')).toBe(46)
  })

  it('counts a rank when it gets closer to the first one only', () => {
    keepShownNumber('beers', 3)
    const better = show(2, true)
    expect(isCounting(better.container)).toBe(true)
    better.unmount()
    expect(isCounting(show(4, true).container)).toBe(false)
  })
})
