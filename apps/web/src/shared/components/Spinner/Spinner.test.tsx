import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { Spinner } from './Spinner'

describe('Spinner', () => {
  it('announces the wait', () => {
    render(<Spinner ariaLabel="Chargement" />)
    expect(screen.getByRole('status', { name: 'Chargement' })).toBeInTheDocument()
  })
})
