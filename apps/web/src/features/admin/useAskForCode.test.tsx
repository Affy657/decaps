import { act, render, screen } from '@testing-library/react'
import { useContext, useLayoutEffect } from 'react'
import { createMemoryRouter, Outlet, RouterProvider } from 'react-router'
import { expect, it } from 'vitest'
import { AskForCodeContext } from './recentProof'
import { useAskForCode } from './useAskForCode'

const FIRST = '/first'
const SECOND = '/second'

function Layout() {
  const { isAsking, askForCode } = useAskForCode()
  return (
    <AskForCodeContext value={askForCode}>
      <p>{isAsking ? 'asking' : 'quiet'}</p>
      <Outlet />
    </AskForCodeContext>
  )
}

it('does not ask for a code while the next page is taking its place', async () => {
  const late = { ask: () => Promise.resolve(true), isProven: Promise.resolve(true) }
  function First() {
    const ask = useContext(AskForCodeContext)
    useLayoutEffect(() => {
      late.ask = ask
    }, [ask])
    return null
  }
  function Second() {
    useLayoutEffect(() => {
      late.isProven = late.ask()
    }, [])
    return null
  }
  const children = [
    { path: FIRST, Component: First },
    { path: SECOND, Component: Second },
  ]
  const router = createMemoryRouter([{ Component: Layout, children }], { initialEntries: [FIRST] })
  render(<RouterProvider router={router} />)
  await act(() => router.navigate(SECOND))
  expect(await late.isProven).toBe(false)
  expect(screen.getByText('quiet')).toBeInTheDocument()
})
