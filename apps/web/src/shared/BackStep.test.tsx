import { act, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { BackStep } from './BackStep'
import { withRouter } from './test/withRouter'

describe('BackStep', () => {
  it('goes back one step instead of leaving the screen', async () => {
    const onBack = vi.fn()
    const { router, screen: page } = withRouter(<BackStep onBack={onBack} />)
    render(page)
    await act(() => router.navigate(-1))
    expect(onBack).toHaveBeenCalledOnce()
    expect(router.state.location.pathname).toBe('/')
  })

  it('lets the member follow a link', async () => {
    const onBack = vi.fn()
    const { router, screen: page } = withRouter(<BackStep onBack={onBack} />)
    render(page)
    await act(() => router.navigate('/elsewhere'))
    expect(screen.getByText('Elsewhere')).toBeInTheDocument()
    expect(onBack).not.toHaveBeenCalled()
  })
})
