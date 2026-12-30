import { act, render, screen } from '@testing-library/react'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { collectionOf, ownedBeer } from '@/features/collection/testBeers'
import { memberBeerWith } from '@/features/friends/testFriends'
import { heldAnswer, stubApi } from '@/shared/test/answers'
import { withApp } from '@/shared/test/withApp'
import { MemberSeriesFigure, MySeriesFigure } from './SeriesFigure'
import { seriesOf } from './testSeries'

const SERIES = [
  seriesOf('full', ['a']),
  seriesOf('also-full', ['a', 'b']),
  seriesOf('started', ['a', 'x']),
  seriesOf('untouched', ['x']),
]

function open(
  address: string,
  series = () => Promise.resolve(Response.json(SERIES)),
  mine = () => Response.json(collectionOf(ownedBeer({ id: 'a' }))),
) {
  stubApi({
    'GET /series': series,
    'GET /me/collection': mine,
    'GET /members/Lucas/collection': () =>
      Response.json([memberBeerWith({ id: 'a' }), memberBeerWith({ id: 'b' })]),
  })
  const router = createMemoryRouter(
    [
      { path: '/me', Component: MySeriesFigure },
      { path: '/members/:username', Component: MemberSeriesFigure },
    ],
    { initialEntries: [address] },
  )
  return render(withApp(<RouterProvider router={router} />))
}

describe('SeriesFigure', () => {
  afterEach(() => vi.unstubAllGlobals())

  it('counts the series that I have completed, and leads to them all', async () => {
    open('/me')
    expect(await screen.findByRole('link', { name: '1 album' })).toHaveAttribute(
      'href',
      '/app/series',
    )
  })

  it('counts those of another member from their own beers', async () => {
    open('/members/Lucas')
    expect(await screen.findByRole('link', { name: '2 albums' })).toHaveAttribute(
      'href',
      '/app/members/Lucas/series',
    )
  })

  it('gives no number before the series are known', async () => {
    const readCollection = vi.fn(() => Response.json(collectionOf(ownedBeer({ id: 'a' }))))
    open('/me', () => heldAnswer().promise, readCollection)
    await vi.waitFor(() => expect(readCollection).toHaveBeenCalled())
    await act(() => Promise.resolve())
    expect(screen.getByRole('link').textContent?.trim()).toBe('album')
  })
})
