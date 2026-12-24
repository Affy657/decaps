import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { axe } from 'vitest-axe'
import { MessageScreen } from './MessageScreen'

describe('MessageScreen', () => {
  it('announces an error', () => {
    render(<MessageScreen tone="error" title="No network" picture={null} />)
    expect(screen.getByRole('alert')).toHaveTextContent('No network')
  })

  it('does not raise an alert for a plain message', () => {
    render(<MessageScreen title="Allow the camera" picture={null} />)
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })

  it('has no accessibility violation', async () => {
    const { container } = render(
      <MessageScreen title="No network" description="Try again later." picture={null}>
        <button type="button">Try again</button>
      </MessageScreen>,
    )
    expect(await axe(container)).toHaveNoViolations()
  })
})
