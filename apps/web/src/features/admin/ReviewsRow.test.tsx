import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { refusal, SAMPLE_PROFILE, stubApi } from '@/shared/test/answers'
import { withApp } from '@/shared/test/withApp'
import { ReviewsRow } from './ReviewsRow'
import { additionWith, changeWith, claimWith, extraAdditionWith, reviewsWith } from './testReviews'

const WAITING = reviewsWith({
  additions: [additionWith()],
  extras: [extraAdditionWith()],
  claims: [claimWith()],
  changeRequests: [changeWith()],
})

function openFor(isAdmin: boolean, answer = () => Response.json(WAITING)) {
  const requests = stubApi({
    'GET /me': () => Response.json({ ...SAMPLE_PROFILE, isAdmin }),
    'GET /admin/reviews': answer,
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
    const row = await screen.findByRole('link', { name: /À faire/ })
    await waitFor(() => expect(row).toHaveTextContent('À faireVisible par toi seul4'))
    await userEvent.click(row)
    expect(address()).toBe('/app/admin/reviews')
  })

  it('shows no count when nothing is waiting', async () => {
    openFor(true, () => Response.json(reviewsWith()))
    const row = await screen.findByRole('link', { name: /À faire/ })
    expect(row).toHaveTextContent('À faireVisible par toi seul')
    expect(row).not.toHaveTextContent('0')
  })

  it('says that a code is needed, instead of an empty count', async () => {
    openFor(true, refusal(403, 'secondCheckNeeded'))
    const row = await screen.findByRole('link', { name: /À faire/ })
    await waitFor(() => expect(row).toHaveTextContent('S’ouvre avec un code de ton appli'))
  })

  it('is not there for the other members, who ask nothing', async () => {
    const { requests } = openFor(false)
    await waitFor(() => expect(requests).toHaveLength(1))
    expect(screen.queryByRole('button')).not.toBeInTheDocument()
    expect(requests.map(({ route }) => route)).toEqual(['GET /me'])
  })
})
