import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { Silhouette } from './Silhouette'

const leffe = {
  container: 'bottle33',
  color: 'blonde',
  labelColor: '#f4e7c8',
  capColor: '#5a1520',
} as const

describe('Silhouette', () => {
  it('draws the matching container from the sprite', () => {
    const { container } = render(<Silhouette {...leffe} ariaLabel="Leffe Blonde" />)
    expect(container.querySelector('use')).toHaveAttribute('href', '/silhouettes.svg#bottle33')
  })

  it('is exposed as an image with its name', () => {
    render(<Silhouette {...leffe} ariaLabel="Leffe Blonde" />)
    expect(screen.getByRole('img', { name: 'Leffe Blonde' })).toBeInTheDocument()
  })

  it('is hidden from assistive technology without a name', () => {
    const { container } = render(<Silhouette {...leffe} />)
    expect(container.querySelector('svg')).toHaveAttribute('aria-hidden', 'true')
  })

  it('passes the brand colors to the drawing', () => {
    const { container } = render(<Silhouette {...leffe} />)
    const svg = container.querySelector('svg')
    expect(svg?.style.getPropertyValue('--l')).toBe('#f4e7c8')
    expect(svg?.style.getPropertyValue('--a')).toBe('#5a1520')
  })
})
