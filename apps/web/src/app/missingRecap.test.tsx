import { act, render, screen } from '@testing-library/react'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { expect, it, vi } from 'vitest'
import { SAMPLE_PROFILE, stubApi } from '@/shared/test/answers'
import { withApp } from '@/shared/test/withApp'
import { MemberRoute } from './MemberRoute'

const LONGER_THAN_A_SUSPENSE_MS = 800

const loadRecap = vi.hoisted(() => vi.fn(() => Promise.reject(new TypeError('Failed to fetch'))))

vi.mock('@/features/recap/RecapOnce', loadRecap)

it('keeps the page of the member when what is new cannot be loaded', async () => {
  stubApi({
    'GET /me': () => Response.json(SAMPLE_PROFILE),
    'GET /me/strikes': () => Response.json([]),
    'GET /me/notifications/new': () => Response.json({ count: 1 }),
  })
  const router = createMemoryRouter(
    [
      {
        Component: MemberRoute,
        children: [{ path: '/app/collection', element: <h1>Collection</h1> }],
      },
    ],
    { initialEntries: ['/app/collection'] },
  )
  render(withApp(<RouterProvider router={router} />))
  await vi.waitFor(() => expect(loadRecap).toHaveBeenCalled())
  await act(() => new Promise((resolve) => setTimeout(resolve, LONGER_THAN_A_SUSPENSE_MS)))
  expect(screen.getByRole('heading', { name: 'Collection' })).toBeVisible()
  expect(screen.queryByRole('dialog')).toBeNull()
})
