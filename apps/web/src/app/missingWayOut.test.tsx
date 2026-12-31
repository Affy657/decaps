import { render, screen } from '@testing-library/react'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import * as pageTexts from '@/shared/i18n/pageTexts'
import { withApp } from '@/shared/test/withApp'
import { loadWayOut } from './loadWayOut'
import { WayOut } from './WayOut'

const INSTAGRAM =
  'Mozilla/5.0 (iPhone; CPU iPhone OS 18_5 like Mac OS X) Mobile/15E148 Instagram 390.0'
const loadPages = vi.hoisted(() => vi.fn(() => Promise.reject(new TypeError('Failed to fetch'))))

vi.mock('@/features/account/signInPages', loadPages)

beforeEach(() => {
  vi.spyOn(navigator, 'userAgent', 'get').mockReturnValue(INSTAGRAM)
})

afterEach(() => vi.restoreAllMocks())

function openHome() {
  const router = createMemoryRouter([
    {
      loader: loadWayOut,
      Component: WayOut,
      children: [{ path: '/', element: <h1>Bienvenue</h1> }],
    },
  ])
  render(withApp(<RouterProvider router={router} />))
}

it('lets the visitor in when the page that leads out cannot be loaded', async () => {
  openHome()
  expect(await screen.findByRole('heading', { name: 'Bienvenue' })).toBeVisible()
  expect(loadPages).toHaveBeenCalled()
})

it('lets the visitor in when its texts cannot be loaded', async () => {
  vi.spyOn(pageTexts, 'loadPageTexts').mockRejectedValue(new TypeError('Failed to fetch'))
  openHome()
  expect(await screen.findByRole('heading', { name: 'Bienvenue' })).toBeVisible()
  expect(await loadWayOut()).toBeNull()
})
