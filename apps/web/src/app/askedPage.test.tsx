import { render, screen, waitFor } from '@testing-library/react'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { PATHS } from '@/shared/paths'
import { SAMPLE_PROFILE, stubApi, visitor } from '@/shared/test/answers'
import { withApp } from '@/shared/test/withApp'
import { routes } from './routes'

const REQUEST = `${PATHS.connectAssistant}?client_id=https%3A%2F%2Fclaude.ai%2F1&state=a%2Bb`

function openAt(path: string) {
  const router = createMemoryRouter(routes, { initialEntries: [path] })
  render(withApp(<RouterProvider router={router} />))
  return () => router.state.location.pathname + router.state.location.search
}

describe('the request of Claude, opened without a session', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
    localStorage.clear()
  })

  it('waits for the sign-in, then comes back once', async () => {
    let isSignedIn = false
    stubApi({
      'GET /me': () =>
        isSignedIn ? Response.json({ ...SAMPLE_PROFILE, isAdmin: true }) : visitor(),
      'GET /admin/second-check': () =>
        Response.json({ isSetUp: true, isOpen: true, recoveryCodesLeft: 8 }),
      'POST /auth/google/sessions': () => {
        isSignedIn = true
        return Response.json({ profileNeeded: false })
      },
    })
    const visited = openAt(REQUEST)
    await waitFor(() => expect(visited()).toBe(PATHS.home))
    localStorage.setItem('google-screen-key', 'key')
    const address = openAt('/app/sign-in/google?code=received')
    await waitFor(() => expect(address()).toBe(REQUEST))
    expect(localStorage.getItem('asked-page')).toBeNull()
  })

  it('remembers no other page', async () => {
    stubApi({ 'GET /me': visitor })
    const address = openAt(PATHS.assistant)
    await waitFor(() => expect(address()).toBe(PATHS.home))
    expect(await screen.findByRole('heading', { name: "Décaps'" })).toBeInTheDocument()
    expect(localStorage.getItem('asked-page')).toBeNull()
  })
})
