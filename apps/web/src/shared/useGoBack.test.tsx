import { act, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createBrowserRouter, RouterProvider } from 'react-router'
import { beforeEach, describe, expect, it } from 'vitest'
import { useGoBack, useLeaveScreens } from './useGoBack'

function BackButton() {
  return <button onClick={useGoBack('/fallback')}>Back</button>
}

function LeaveButton() {
  const leave = useLeaveScreens('/fallback')
  return <button onClick={() => leave(2)}>Leave</button>
}

function openAt(address: string) {
  window.history.replaceState(null, '', address)
  const router = createBrowserRouter([
    { path: '/link', element: 'The link' },
    { path: '/page', Component: BackButton },
    { path: '/last', Component: LeaveButton },
    { path: '/fallback', element: 'The fallback' },
  ])
  render(<RouterProvider router={router} />)
  return router
}

describe('useGoBack', () => {
  beforeEach(() => window.history.replaceState(null, '', '/'))

  it('stays in the app when a link led to the first screen', async () => {
    const router = openAt('/link')
    await act(() => router.navigate('/page', { replace: true }))
    await userEvent.click(screen.getByRole('button', { name: 'Back' }))
    expect(await screen.findByText('The fallback')).toBeInTheDocument()
  })

  it('returns to the screen before', async () => {
    const router = openAt('/link')
    await act(() => router.navigate('/page'))
    await userEvent.click(screen.getByRole('button', { name: 'Back' }))
    expect(await screen.findByText('The link')).toBeInTheDocument()
  })
})

describe('useLeaveScreens', () => {
  beforeEach(() => window.history.replaceState(null, '', '/'))

  it('leaves several screens at once', async () => {
    const router = openAt('/link')
    await act(() => router.navigate('/page'))
    await act(() => router.navigate('/last'))
    await userEvent.click(screen.getByRole('button', { name: 'Leave' }))
    expect(await screen.findByText('The link')).toBeInTheDocument()
  })

  it('leaves none of them behind when there are not that many', async () => {
    const router = openAt('/link')
    await act(() => router.navigate('/last'))
    await userEvent.click(screen.getByRole('button', { name: 'Leave' }))
    expect(await screen.findByText('The fallback')).toBeInTheDocument()
    expect(window.history.state).toMatchObject({ idx: 0 })
  })

  it('stays in the app when a link led straight to the screen', async () => {
    openAt('/last')
    await userEvent.click(screen.getByRole('button', { name: 'Leave' }))
    expect(await screen.findByText('The fallback')).toBeInTheDocument()
  })
})
