import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { CountCap } from './CountCap'

describe('CountCap', () => {
  it.each([
    { count: 1, shown: '1' },
    { count: 99, shown: '99' },
    { count: 1240, shown: '99+' },
  ])('shows $shown for $count', ({ count, shown }) => {
    render(<CountCap count={count} />)
    expect(screen.getByText(shown)).toBeInTheDocument()
  })

  it('shows nothing when nothing waits', () => {
    const { container } = render(<CountCap count={0} />)
    expect(container).toBeEmptyDOMElement()
  })
})
