import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { axe } from 'vitest-axe'
import { CrimpedFrame } from './CrimpedFrame'

describe('CrimpedFrame', () => {
  it('frames a photo', () => {
    const { container } = render(<CrimpedFrame photo="/beer.webp" />)
    expect(container.querySelector('image')).toHaveAttribute('href', '/beer.webp')
  })

  it('holds a replacement when there is no photo', () => {
    const { container } = render(<CrimpedFrame>No photo</CrimpedFrame>)
    expect(screen.getByText('No photo')).toBeInTheDocument()
    expect(container.querySelector('image')).toBeNull()
  })

  it('stands the photo whole on the color of the beer', () => {
    const { container } = render(
      <CrimpedFrame shape="portrait" photo="/beer.webp" beerColor="red" />,
    )
    expect(container.querySelector('image')).toHaveAttribute('preserveAspectRatio', 'xMidYMid meet')
  })

  it('keeps the color of the beer without a photo', () => {
    const { container } = render(<CrimpedFrame shape="portrait" beerColor="red" />)
    expect(container.querySelector('.window')).toHaveClass('filled')
  })

  it.each(['ghost', 'strongGhost', 'filling'] as const)('is accessible as a %s', async (look) => {
    const { container } = render(<CrimpedFrame shape="portrait" look={look} />)
    expect(await axe(container)).toHaveNoViolations()
  })

  it('has no accessibility violation', async () => {
    const { container } = render(<CrimpedFrame muted photo="/beer.webp" />)
    expect(await axe(container)).toHaveNoViolations()
  })
})
