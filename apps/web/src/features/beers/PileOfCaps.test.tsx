import { render } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { PileOfCaps } from './PileOfCaps'
import styles from './PileOfCaps.module.css'

const fallingIn = (container: HTMLElement) =>
  [...container.querySelectorAll<SVGPathElement>(`.${styles['falling']}`)].map(({ style }) =>
    style.getPropertyValue('--caps-below'),
  )

describe('PileOfCaps', () => {
  it('drops its caps from the bottom one to the top one, each with its edge', () => {
    const { container } = render(<PileOfCaps falling caps={['blonde', 'red', 'brown']} />)
    expect(fallingIn(container)).toEqual(['0', '1', '2', '0', '1', '2'])
  })

  it('stands still otherwise', () => {
    const { container } = render(<PileOfCaps caps={['blonde', 'red']} />)
    expect(fallingIn(container)).toEqual([])
  })
})
