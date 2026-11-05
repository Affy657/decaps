import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { Card } from './Card'

describe('Card', () => {
  it('renders its content', () => {
    render(<Card>Leffe Blonde</Card>)
    expect(screen.getByText('Leffe Blonde')).toBeInTheDocument()
  })

  it('renders as the requested element', () => {
    render(<Card as="article">Leffe Blonde</Card>)
    expect(screen.getByRole('article')).toHaveTextContent('Leffe Blonde')
  })
})
