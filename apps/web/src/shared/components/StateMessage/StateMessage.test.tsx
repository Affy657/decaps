import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { StateMessage } from './StateMessage'

describe('StateMessage', () => {
  it('shows a title, a description and an action', () => {
    render(
      <StateMessage
        title="Ta collection est vide"
        description="Scanne ta première bière."
        action={<button>Scanner</button>}
      />,
    )
    expect(screen.getByRole('heading', { name: 'Ta collection est vide' })).toBeInTheDocument()
    expect(screen.getByText('Scanne ta première bière.')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Scanner' })).toBeInTheDocument()
  })

  it('alerts assistive technology for an error', () => {
    render(<StateMessage tone="error" title="Le serveur ne répond pas" />)
    expect(screen.getByRole('alert')).toHaveTextContent('Le serveur ne répond pas')
  })
})
