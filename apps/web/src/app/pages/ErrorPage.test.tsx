import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { ErrorPage } from './ErrorPage'

describe('ErrorPage', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('reloads the page', async () => {
    const reload = vi.fn()
    vi.stubGlobal('location', { reload })
    render(<ErrorPage />)
    await userEvent.click(screen.getByRole('button', { name: 'Recharger' }))
    expect(reload).toHaveBeenCalledOnce()
  })
})
