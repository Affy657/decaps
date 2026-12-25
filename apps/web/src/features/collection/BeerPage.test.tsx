import { act, render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { axe } from 'vitest-axe'
import type { BeerFormat } from '@/shared/domain/format'
import { refusal, stubApi } from '@/shared/test/answers'
import { withApp } from '@/shared/test/withApp'
import { BeerPage } from './BeerPage'
import { catalogBeerWith, collectionOf, friendWithBeer, ownedBeer } from './testBeers'

function open(address: string) {
  const router = createMemoryRouter(
    [
      { path: '/app/collection', element: null },
      { path: '/app/collection/:beerId', Component: BeerPage },
    ],
    { initialEntries: [address] },
  )
  return { router, ...render(withApp(<RouterProvider router={router} />)) }
}

const formats = (...list: readonly (readonly [BeerFormat, number, string])[]) =>
  list.map(([format, volumeCentiliters, day]) => ({
    format,
    volumeCentiliters,
    addedAt: `2026-12-${day}T20:00:00Z`,
    correctableCode: null,
  }))
const AMBER = ownedBeer({
  id: 'la-factice-ambree',
  name: 'La Factice Ambrée',
  color: 'amber',
  style: null,
  alcoholByVolume: 6,
  rating: 4.5,
  formats: formats(['bottle33', 33, '14'], ['bottle25', 25, '16'], ['bottle75', 75, '19']),
})
const noContent = () => new Response(null, { status: 204 })
const ANSWERS = {
  'GET /me/collection': () => Response.json(collectionOf(AMBER, ownedBeer({ id: 'pipeau' }))),
  'PUT /me/collection/pipeau/rating': noContent,
  'DELETE /me/collection/pipeau/rating': noContent,
  'PUT /me/collection/pipeau/like': noContent,
}

const ABOUT_UNITS = 'En savoir plus : unités d’alcool'

describe('BeerPage', () => {
  beforeEach(() => {
    stubApi(ANSWERS)
  })

  afterEach(() => vi.unstubAllGlobals())

  it('shows the average taste of a beer, owned or not', async () => {
    const tasteProfile = {
      members: 3,
      bitter: 4,
      sweet: null,
      sour: null,
      fruity: 2,
      roasted: null,
    }
    stubApi({
      ...ANSWERS,
      'GET /beers/pipeau': () => Response.json(catalogBeerWith({ tasteProfile })),
      'GET /beers/postiche': () => Response.json(catalogBeerWith({ id: 'postiche', tasteProfile })),
    })
    const { unmount } = open('/app/collection/pipeau')
    expect(await screen.findByRole('progressbar', { name: 'Amère' })).toHaveValue(80)
    expect(screen.getByRole('button', { name: 'Noter le goût' })).toBeInTheDocument()
    unmount()
    open('/app/collection/postiche')
    expect(await screen.findByRole('progressbar', { name: 'Amère' })).toHaveValue(80)
    expect(screen.queryByRole('button', { name: 'Noter le goût' })).not.toBeInTheDocument()
  })

  it('shows the beer with every format and its date', async () => {
    const { container } = open('/app/collection/la-factice-ambree')
    expect(await screen.findByRole('heading', { name: 'La Factice Ambrée' })).toHaveFocus()
    expect(screen.getByText('Ambrée, 6 %')).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Tes 3 formats' })).toBeInTheDocument()
    expect(screen.getByText('14 décembre')).toBeInTheDocument()
    const formatList = within(screen.getByRole('list', { name: 'Tes 3 formats' }))
    const units = formatList.getAllByRole('img', { name: /unités? d’alcool$/ })
    expect(units.map((unit) => [unit.getAttribute('aria-label'), unit.textContent])).toEqual([
      ['1,6 unité d’alcool', '1,6'],
      ['1,2 unité d’alcool', '1,2'],
      ['3,6 unités d’alcool', '3,6'],
    ])
    expect(screen.queryByText(/10 g/)).not.toBeInTheDocument()
    expect(await axe(container)).toHaveNoViolations()
  })

  it('tells what a unit of alcohol is to the member who asks', async () => {
    open('/app/collection/pipeau')
    const rule = /10 g d’alcool pur/
    expect(await screen.findByRole('button', { name: ABOUT_UNITS })).toBeInTheDocument()
    expect(screen.queryByText(rule)).not.toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: ABOUT_UNITS }))
    expect(screen.getByText(rule)).toBeInTheDocument()
  })

  it('stays silent about the alcohol units when the strength is unknown', async () => {
    const beer = ownedBeer({ alcoholByVolume: null })
    stubApi({ 'GET /me/collection': () => Response.json(collectionOf(beer)) })
    open('/app/collection/postiche')
    expect(await screen.findByRole('list', { name: 'Ton format' })).toBeInTheDocument()
    expect(screen.queryByRole('img', { name: /unité/ })).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: ABOUT_UNITS })).not.toBeInTheDocument()
  })

  it('rates, refines to a half, then removes the rating', async () => {
    open('/app/collection/pipeau')
    const rating = await screen.findByRole('slider', { name: 'Ta note' })
    expect(screen.getByText('À noter')).toBeInTheDocument()
    expect(rating).toHaveAttribute('aria-valuetext', 'pas encore notée')
    const fourth = document.querySelector('[data-star="4"]')
    await userEvent.click(fourth as Element)
    expect(rating).toHaveAttribute('aria-valuetext', '4 sur 5')
    await userEvent.click(document.querySelector('[data-star="4"]') as Element)
    expect(rating).toHaveAttribute('aria-valuetext', '3,5 sur 5')
    await userEvent.click(screen.getByRole('button', { name: 'Retirer' }))
    expect(screen.getByText('À noter')).toBeInTheDocument()
    expect(rating).toHaveFocus()
  })

  it('likes the beer', async () => {
    open('/app/collection/pipeau')
    const like = await screen.findByRole('button', { name: 'Aimer cette bière' })
    await userEvent.click(like)
    expect(like).toHaveAttribute('aria-pressed', 'true')
  })

  it('offers to suggest a change', async () => {
    open('/app/collection/pipeau')
    expect(await screen.findByRole('link', { name: 'Proposer un changement' })).toHaveAttribute(
      'href',
      '/app/collection/pipeau/change',
    )
  })

  it('leads to the right format, for the formats that I picked', async () => {
    const [picked, given] = formats(['can50', 50, '14'], ['bottle33', 33, '16'])
    if (picked === undefined || given === undefined) throw new Error('A format is missing.')
    const beer = ownedBeer({
      formats: [{ ...picked, correctableCode: '02000000000015' }, given],
    })
    stubApi({ 'GET /me/collection': () => Response.json(collectionOf(beer)) })
    open('/app/collection/postiche')
    const changes = await screen.findAllByRole('link', { name: /Changer le format/ })
    expect(changes).toHaveLength(1)
    expect(changes[0]).toHaveAccessibleName('Changer le format canette 50 cl')
    expect(changes[0]).toHaveAttribute('href', '/app/collection/postiche/formats/can50')
  })

  it('tells apart two formats of the same volume, and only those', async () => {
    const beer = ownedBeer({
      formats: formats(['can33', 33, '14'], ['bottle33', 33, '15'], ['can50', 50, '16']),
    })
    stubApi({ 'GET /me/collection': () => Response.json(collectionOf(beer)) })
    open('/app/collection/postiche')
    const list = await screen.findByRole('list', { name: 'Tes 3 formats' })
    const shown = within(list).getAllByRole('listitem')
    expect(shown[0]).toHaveTextContent(/33 cl\s*Canette/)
    expect(shown[1]).toHaveTextContent(/33 cl\s*Bouteille/)
    expect(shown[2]).not.toHaveTextContent('Canette')
  })

  it('writes the first day of a month in full', async () => {
    const beer = ownedBeer({ formats: formats(['can50', 50, '01']) })
    stubApi({ 'GET /me/collection': () => Response.json(collectionOf(beer)) })
    open('/app/collection/postiche')
    expect(await screen.findByText('1er décembre')).toBeInTheDocument()
  })

  it('goes back to the same view of the collection', async () => {
    const { router } = open('/app/collection?filters=red')
    await act(() => router.navigate('/app/collection/pipeau'))
    await screen.findByRole('heading', { name: 'Postiche', level: 1 })
    await userEvent.click(screen.getByRole('button', { name: 'Retour' }))
    expect(router.state.location.search).toBe('?filters=red')
  })

  it('goes to the collection when the address was opened directly', async () => {
    const { router } = open('/app/collection/pipeau')
    await screen.findByRole('heading', { name: 'Postiche', level: 1 })
    await userEvent.click(screen.getByRole('button', { name: 'Retour' }))
    expect(router.state.location.pathname).toBe('/app/collection')
  })

  it('lets me go back while the beer is loading', async () => {
    stubApi({ 'GET /me/collection': () => new Promise<Response>(() => undefined) })
    const { container, router } = open('/app/collection/pipeau')
    expect(screen.getByRole('status', { name: 'Chargement' })).toBeInTheDocument()
    expect(await axe(container)).toHaveNoViolations()
    await userEvent.click(screen.getByRole('button', { name: 'Retour' }))
    expect(router.state.location.pathname).toBe('/app/collection')
  })

  it.each([
    { rating: null, order: ['Ta note', 'Lucas l’a aussi'] },
    { rating: 4, order: ['Lucas l’a aussi', 'Ta note'] },
  ])('puts what is left to do first, when my rating is $rating', async ({ rating, order }) => {
    stubApi({
      ...ANSWERS,
      'GET /me/collection': () =>
        Response.json(collectionOf(ownedBeer({ id: 'pipeau', name: 'Pipeau', rating }))),
      'GET /beers/pipeau': () =>
        Response.json(catalogBeerWith({ friends: [friendWithBeer({ username: 'Lucas' })] })),
    })
    open('/app/collection/pipeau')
    await screen.findByRole('heading', { name: 'Lucas l’a aussi' })
    const titles = screen.getAllByRole('heading', { level: 2 }).map((title) => title.textContent)
    expect(titles.filter((title) => order.includes(title))).toEqual(order)
  })

  it('tells which friends have the beer too, with their ratings', async () => {
    stubApi({
      ...ANSWERS,
      'GET /beers/pipeau': () =>
        Response.json(
          catalogBeerWith({
            friends: [
              friendWithBeer({ username: 'Lucas', rating: 4 }),
              friendWithBeer({ username: 'Inès', rating: null }),
            ],
          }),
        ),
    })
    const { container } = open('/app/collection/pipeau')
    const friends = within(await screen.findByRole('list', { name: '2 amis l’ont aussi' }))
    expect(friends.getAllByRole('link').map((link) => link.getAttribute('aria-label'))).toEqual([
      'Lucas, note 4 sur 5',
      'Inès, pas encore notée',
    ])
    expect(friends.getAllByRole('link')[1]).toHaveAttribute('href', '/app/members/In%C3%A8s')
    expect(await axe(container)).toHaveNoViolations()
  })

  it('folds a long list of friends, then shows them all', async () => {
    const names = ['Lucas', 'Inès', 'Manon', 'Camille', 'Théo', 'Marius', 'Zoé', 'Bob']
    stubApi({
      ...ANSWERS,
      'GET /beers/pipeau': () =>
        Response.json(
          catalogBeerWith({ friends: names.map((username) => friendWithBeer({ username })) }),
        ),
    })
    open('/app/collection/pipeau')
    const friends = within(await screen.findByRole('list', { name: '8 amis l’ont aussi' }))
    expect(friends.getAllByRole('link')).toHaveLength(6)
    await userEvent.click(screen.getByRole('button', { name: 'Voir les 2 autres' }))
    expect(friends.getAllByRole('link')).toHaveLength(8)
    expect(friends.getByRole('link', { name: /^Zoé/ })).toHaveFocus()
    expect(screen.queryByRole('button', { name: /^Voir/ })).not.toBeInTheDocument()
  })

  it('stays quiet when no friend has the beer', async () => {
    const requests = stubApi({
      ...ANSWERS,
      'GET /beers/pipeau': () => Response.json(catalogBeerWith()),
    })
    open('/app/collection/pipeau')
    await screen.findByRole('heading', { name: 'Ta note' })
    await waitFor(() => expect(requests.map(({ route }) => route)).toContain('GET /beers/pipeau'))
    expect(screen.queryByText(/aussi/)).not.toBeInTheDocument()
  })

  it('shows a beer that only the friends have, and leads to the scan', async () => {
    stubApi({
      ...ANSWERS,
      'GET /beers/sornette': () =>
        Response.json(
          catalogBeerWith({
            id: 'sornette',
            name: 'Sornette',
            friends: [
              friendWithBeer({ username: 'Lucas', rating: 4.5, formats: ['bottle33'] }),
              friendWithBeer({ username: 'Inès', rating: 4, formats: ['can50', 'bottle33'] }),
            ],
          }),
        ),
    })
    const { container } = open('/app/collection/sornette')
    expect(await screen.findByRole('heading', { name: 'Sornette', level: 1 })).toHaveFocus()
    expect(screen.getByText('Ambrée, 7,8 %')).toBeInTheDocument()
    const formatList = within(screen.getByRole('list', { name: 'Les formats de tes amis' }))
    expect(formatList.getByText('33 cl')).toBeInTheDocument()
    expect(formatList.getByRole('img', { name: '2,1 unités d’alcool' })).toBeInTheDocument()
    expect(formatList.getByText('50 cl')).toBeInTheDocument()
    expect(formatList.getByRole('img', { name: '3,1 unités d’alcool' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /Pas dans ta collection/ })).toHaveAttribute(
      'href',
      '/app/scan',
    )
    const friends = within(screen.getByRole('list', { name: 'Chez tes amis' }))
    expect(friends.getAllByRole('link')).toHaveLength(2)
    expect(screen.queryByRole('slider')).not.toBeInTheDocument()
    expect(await axe(container)).toHaveNoViolations()
  })

  it('shows a beer that nobody around has', async () => {
    stubApi({
      ...ANSWERS,
      'GET /beers/sornette': () => Response.json(catalogBeerWith({ name: 'Sornette' })),
    })
    open('/app/collection/sornette')
    expect(await screen.findByRole('heading', { name: 'Sornette' })).toBeInTheDocument()
    expect(screen.queryByText('Chez tes amis')).not.toBeInTheDocument()
    expect(screen.queryByRole('img', { name: /unité/ })).not.toBeInTheDocument()
  })

  it('shows a beer of the friends after a second try', async () => {
    let answer = refusal(500, 'unexpected')
    stubApi({ ...ANSWERS, 'GET /beers/sornette': () => answer() })
    open('/app/collection/sornette')
    const retry = await screen.findByRole('button', { name: 'Réessayer' })
    answer = () => Response.json(catalogBeerWith({ name: 'Sornette' }))
    await userEvent.click(retry)
    expect(await screen.findByRole('heading', { name: 'Sornette' })).toBeInTheDocument()
  })

  it('offers the collection when the beer left the catalog', async () => {
    stubApi({ ...ANSWERS, 'GET /beers/unknown': refusal(404, 'unexpected') })
    open('/app/collection/unknown')
    expect(await screen.findByRole('link', { name: 'Voir ma collection' })).toBeInTheDocument()
    expect(screen.getByText('Cette bière n’est plus au catalogue')).toBeInTheDocument()
    expect(screen.getByRole('heading', { level: 1 })).toHaveFocus()
  })

  it('says when the collection cannot be read', async () => {
    stubApi({ 'GET /me/collection': refusal(500, 'unexpected') })
    open('/app/collection/pipeau')
    expect(await screen.findByRole('alert')).toHaveTextContent('Un problème est survenu')
  })
})
