import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { Card } from './Card'

describe('Card', () => {
  it('renders its content', () => {
    render(<Card>La Factice Blonde</Card>)
    expect(screen.getByText('La Factice Blonde')).toBeInTheDocument()
  })

  it('renders as the requested element', () => {
    render(<Card as="article">La Factice Blonde</Card>)
    expect(screen.getByRole('article')).toHaveTextContent('La Factice Blonde')
  })
})
