import { onlineManager } from '@tanstack/react-query'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { axe } from 'vitest-axe'
import type { PublicBeer } from '@/shared/api/client'
import { refusal, SAMPLE_PROFILE, stubApi, visitor } from '@/shared/test/answers'
import { withApp } from '@/shared/test/withApp'
import { routes } from './routes'

const PIPEAU: PublicBeer = {
  name: 'Pipeau',
  style: null,
  color: 'amber',
  alcoholByVolume: 7.8,
  catalogPhoto: null,
  catalogPhotos: [],
  formats: ['bottle33', 'can50'],
  totals: { memberCount: 48, ratingCount: 41, averageRating: 4.1, likeCount: 23 },
  isToFind: false,
  tasteProfile: { members: 12, bitter: 4, sweet: null, sour: null, fruity: 2, roasted: null },
}

function openLink() {
  const router = createMemoryRouter(routes, { initialEntries: ['/beers/pipeau'] })
  const { container } = render(withApp(<RouterProvider router={router} />))
  return { container, address: () => router.state.location.pathname }
}

const stubBeer = (beer: () => Response) =>
  stubApi({ 'GET /me': visitor, 'GET /beers/pipeau/public': beer })

describe('the link of a beer', () => {
  afterEach(() => {
    onlineManager.setOnline(true)
    vi.unstubAllGlobals()
  })

  it('shows a visitor the beer and the totals of all the members', async () => {
    stubBeer(() => Response.json(PIPEAU))
    const { container } = openLink()
    expect(await screen.findByRole('heading', { name: 'Pipeau', level: 1 })).toBeInTheDocument()
    expect(screen.getByRole('list', { name: 'Tous les membres' })).toHaveTextContent(
      '4,1 41 notes2348',
    )
    expect(screen.getByRole('progressbar', { name: 'Amère' })).toHaveValue(80)
    await userEvent.click(screen.getByRole('button', { name: 'Canette 50 cl' }))
    expect(screen.getByText('3,1 unités d’alcool')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Ouvrir Décaps’' })).toHaveAttribute('href', '/')
    expect(screen.queryByRole('button', { name: 'Plus d’actions' })).not.toBeInTheDocument()
    expect(await axe(container)).toHaveNoViolations()
  })

  it('says what is still to learn about a beer that nobody found yet', async () => {
    stubBeer(() =>
      Response.json({
        ...PIPEAU,
        color: null,
        alcoholByVolume: null,
        formats: [],
        totals: { memberCount: 0, ratingCount: 0, averageRating: null, likeCount: null },
        tasteProfile: null,
        isToFind: true,
      }),
    )
    openLink()
    expect(await screen.findByRole('region', { name: 'Encore un mystère' })).toHaveTextContent(
      'Photo?Couleur?Style?Degré?',
    )
  })

  it('only tells the style, since the guide is for the members', async () => {
    stubBeer(() => Response.json({ ...PIPEAU, style: 'tripel' }))
    openLink()
    expect(await screen.findByText('Ambrée, triple, 7,8 %')).toBeInTheDocument()
    expect(screen.queryByRole('link', { name: /triple/i })).not.toBeInTheDocument()
  })

  it.each([
    [404, 'unknownBeer'],
    [400, 'unexpected'],
  ] as const)('says when the beer is not there, on a %s', async (status, code) => {
    stubBeer(refusal(status, code))
    openLink()
    expect(await screen.findByRole('link', { name: 'Retour à l’accueil' })).toHaveAttribute(
      'href',
      '/',
    )
  })

  it('tries again when the server did not answer', async () => {
    stubBeer(refusal(409, 'unexpected'))
    openLink()
    const retry = await screen.findByRole('button', { name: 'Réessayer' }, { timeout: 10_000 })
    stubBeer(() => Response.json(PIPEAU))
    await userEvent.click(retry)
    expect(await screen.findByRole('heading', { name: 'Pipeau', level: 1 })).toBeInTheDocument()
  }, 15_000)

  it('tells a visitor without network what is wrong', async () => {
    onlineManager.setOnline(false)
    stubBeer(() => Response.json(PIPEAU))
    openLink()
    expect(await screen.findByRole('button', { name: 'Réessayer' })).toBeInTheDocument()
  })

  it('takes a member to the page in their app', async () => {
    stubApi({
      'GET /me': () => Response.json(SAMPLE_PROFILE),
      'GET /me/collection': refusal(400, 'unexpected'),
      'GET /beers/pipeau': refusal(404, 'unknownBeer'),
    })
    const { address } = openLink()
    await waitFor(() => expect(address()).toBe('/app/collection/pipeau'))
  })
})
