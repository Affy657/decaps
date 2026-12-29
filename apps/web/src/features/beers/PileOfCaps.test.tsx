import { fireEvent, render } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { vibrate } from '@/shared/feedback/vibrations'
import { PileOfCaps } from './PileOfCaps'
import styles from './PileOfCaps.module.css'

const fallingIn = (container: HTMLElement) =>
  [...container.querySelectorAll<SVGElement>(`.${styles['falling']}`)].map(({ style }) =>
    style.getPropertyValue('--caps-below'),
  )

vi.mock('@/shared/feedback/vibrations')

const pileIn = (container: HTMLElement) => {
  const pile = container.querySelector(`.${styles['pile']}`)
  if (pile === null) throw new Error('There is no pile.')
  return pile
}

const tiltsIn = (container: HTMLElement) =>
  [...container.querySelectorAll<SVGPathElement>(`.${styles['cap']}`)].map(({ style }) =>
    style.getPropertyValue('--cap-tilt'),
  )

describe('PileOfCaps', () => {
  it('drops its caps from the bottom one to the top one, each with its shadow and its edge', () => {
    const { container } = render(<PileOfCaps falling caps={['blonde', 'red', 'brown']} />)
    expect(fallingIn(container)).toEqual(['0', '1', '2', '0', '1', '2', '0', '1', '2'])
  })

  it('drops each cap in a drawing of its own, which the phone moves without painting again', () => {
    const { container } = render(<PileOfCaps falling caps={['blonde', 'red']} />)
    const drawings = [...container.querySelectorAll('svg')]
    expect(drawings).toHaveLength(6)
    expect(drawings.every(({ classList }) => classList.contains(styles['falling'] ?? ''))).toBe(
      true,
    )
    expect(drawings.every((drawing) => drawing.querySelectorAll('path').length === 1)).toBe(true)
  })

  it.each([true, false])('gives no shadow to a ghost, falling: %s', (falling) => {
    const { container } = render(<PileOfCaps ghost falling={falling} caps={['blonde', 'red']} />)
    expect(container.querySelectorAll(`.${styles['edge']}`)).toHaveLength(2)
  })

  it('stands still otherwise', () => {
    const { container } = render(<PileOfCaps caps={['blonde', 'red']} />)
    expect(fallingIn(container)).toEqual([])
  })

  it('sways when it is touched, and its top cap stays askew', () => {
    const { container } = render(<PileOfCaps loose falling caps={['blonde', 'red', 'brown']} />)
    fireEvent.click(pileIn(container))
    expect(tiltsIn(container)).toEqual(['0deg', '0deg', '8deg'])
    expect(fallingIn(container)).toEqual([])
    expect(vibrate).toHaveBeenCalledWith('land')
  })

  it('tips its top cap to the other side the next time', () => {
    const { container } = render(<PileOfCaps loose caps={['blonde', 'red']} />)
    fireEvent.click(pileIn(container))
    fireEvent.click(pileIn(container))
    expect(tiltsIn(container)).toEqual(['0deg', '-8deg'])
  })

  it('does not move when it is not loose', () => {
    const { container } = render(<PileOfCaps caps={['blonde', 'red']} />)
    fireEvent.click(pileIn(container))
    expect(tiltsIn(container)).toEqual(['', ''])
  })
})
