import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { StateMessage } from './StateMessage'

describe('StateMessage', () => {
  it('shows a title, a description and an action', () => {
    render(
      <StateMessage
        title="Your collection is empty"
        description="Scan your first beer."
        action={<button>Scan</button>}
      />,
    )
    expect(screen.getByRole('heading', { name: 'Your collection is empty' })).toBeInTheDocument()
    expect(screen.getByText('Scan your first beer.')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Scan' })).toBeInTheDocument()
  })

  it('alerts assistive technology for an error', () => {
    render(<StateMessage tone="error" title="The server is not responding" />)
    expect(screen.getByRole('alert')).toHaveTextContent('The server is not responding')
  })
})
