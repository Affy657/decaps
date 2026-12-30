import { render, screen } from '@testing-library/react'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { afterEach, expect, it, vi } from 'vitest'
import { SAMPLE_PROFILE, stubApi } from '@/shared/test/answers'
import { withApp } from '@/shared/test/withApp'
import { expectWelcomeTour, isWelcomeTourDue } from '@/shared/welcomeTour'
import { MemberRoute } from './MemberRoute'

const loadTour = vi.hoisted(() => vi.fn(() => Promise.reject(new TypeError('Failed to fetch'))))

vi.mock('@/features/welcome/WelcomeTour', loadTour)

afterEach(() => localStorage.clear())

it('lets a new member in when the tour cannot be loaded, and keeps it for the next time', async () => {
  expectWelcomeTour()
  stubApi({
    'GET /me': () => Response.json(SAMPLE_PROFILE),
    'GET /me/strikes': () => Response.json([]),
  })
  const router = createMemoryRouter([
    { Component: MemberRoute, children: [{ path: '/', element: <h1>Collection</h1> }] },
  ])
  render(withApp(<RouterProvider router={router} />))
  expect(await screen.findByRole('heading', { name: 'Collection' })).toBeVisible()
  expect(loadTour).toHaveBeenCalled()
  expect(isWelcomeTourDue()).toBe(true)
})
