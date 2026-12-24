import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { SAMPLE_PROFILE, stubApi } from '@/shared/test/answers'
import { withApp } from '@/shared/test/withApp'
import { ReviewsRow } from './ReviewsRow'
import { additionWith } from './testReviews'

function openFor(isAdmin: boolean, additions: readonly unknown[] = [additionWith()]) {
  const requests = stubApi({
    'GET /me': () => Response.json({ ...SAMPLE_PROFILE, isAdmin }),
    'GET /admin/reviews': () => Response.json({ additions }),
  })
  const router = createMemoryRouter([
    { path: '/', Component: ReviewsRow },
    { path: '/app/admin/reviews', element: null },
  ])
  render(withApp(<RouterProvider router={router} />))
  return { requests, address: () => router.state.location.pathname }
}

describe('ReviewsRow', () => {
  afterEach(() => vi.unstubAllGlobals())

  it('counts what the admin has to check, and leads there', async () => {
    const { address } = openFor(true)
    const row = await screen.findByRole('button', { name: /À vérifier/ })
    await waitFor(() => expect(row).toHaveTextContent('À vérifierVisible par toi seul1'))
    await userEvent.click(row)
    expect(address()).toBe('/app/admin/reviews')
  })

  it('shows no count when nothing is waiting', async () => {
    openFor(true, [])
    const row = await screen.findByRole('button', { name: /À vérifier/ })
    expect(row).toHaveTextContent('À vérifierVisible par toi seul')
    expect(row).not.toHaveTextContent('0')
  })

  it('is not there for the other members, who ask nothing', async () => {
    const { requests } = openFor(false)
    await waitFor(() => expect(requests).toHaveLength(1))
    expect(screen.queryByRole('button')).not.toBeInTheDocument()
    expect(requests.map(({ route }) => route)).toEqual(['GET /me'])
  })
})
