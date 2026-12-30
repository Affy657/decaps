import { act, render, screen } from '@testing-library/react'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { afterEach, expect, it, vi } from 'vitest'
import { expectPasskeyOffer, isPasskeyOfferDue } from '@/features/account/passkeyOffer'
import { SAMPLE_PROFILE, stubApi } from '@/shared/test/answers'
import { withApp } from '@/shared/test/withApp'
import { MemberRoute } from './MemberRoute'

const LONGER_THAN_A_SUSPENSE_MS = 800

const loadSheet = vi.hoisted(() => vi.fn(() => Promise.reject(new TypeError('Failed to fetch'))))

vi.mock('@/features/account/PasskeyOfferSheet', loadSheet)

afterEach(() => localStorage.clear())

it('keeps the page of the member when the offer of a passkey cannot be loaded', async () => {
  expectPasskeyOffer()
  stubApi({
    'GET /me': () => Response.json(SAMPLE_PROFILE),
    'GET /me/strikes': () => Response.json([]),
  })
  const router = createMemoryRouter([
    { Component: MemberRoute, children: [{ path: '/', element: <h1>Collection</h1> }] },
  ])
  render(withApp(<RouterProvider router={router} />))
  await vi.waitFor(() => expect(loadSheet).toHaveBeenCalled())
  await act(() => new Promise((resolve) => setTimeout(resolve, LONGER_THAN_A_SUSPENSE_MS)))
  expect(screen.getByRole('heading', { name: 'Collection' })).toBeVisible()
  expect(screen.queryByRole('dialog')).toBeNull()
  expect(isPasskeyOfferDue()).toBe(true)
})
