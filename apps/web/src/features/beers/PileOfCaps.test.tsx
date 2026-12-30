import { render } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { PileOfCaps } from './PileOfCaps'
import styles from './PileOfCaps.module.css'

const capsIn = (container: HTMLElement) => container.querySelectorAll(`.${styles['cap']}`)
const edgesIn = (container: HTMLElement) => container.querySelectorAll(`.${styles['edge']}`)

describe('PileOfCaps', () => {
  it('draws each cap with its edge and its shadow', () => {
    const { container } = render(<PileOfCaps color="red" capCount={3} />)
    expect(capsIn(container)).toHaveLength(3)
    expect(edgesIn(container)).toHaveLength(6)
  })

  it('gives no shadow to a ghost', () => {
    const { container } = render(<PileOfCaps ghost color="red" capCount={2} />)
    expect(edgesIn(container)).toHaveLength(2)
  })
})
