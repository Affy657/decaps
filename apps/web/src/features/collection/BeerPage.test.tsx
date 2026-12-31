import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { act, cleanup, render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { axe } from 'vitest-axe'
import type { BeerInfo } from '@/shared/api/client'
import type { BeerFormat } from '@/shared/domain/format'
import { keepLanguageChoice } from '@/shared/i18n/languages'
import { loadPageTexts } from '@/shared/i18n/pageTexts'
import { refusal, stubApi } from '@/shared/test/answers'
import { withTexts } from '@/shared/test/withTexts'
import { BeerPage } from './BeerPage'
import { catalogBeerWith, collectionOf, friendWithBeer, ownedBeer, sentByWith } from './testBeers'

function open(address: string) {
  const router = createMemoryRouter(
    [
      { path: '/app/collection', element: null },
      { path: '/app/collection/:beerId', loader: loadPageTexts, Component: BeerPage },
    ],
    { initialEntries: [address] },
  )
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } })
  const page = <RouterProvider router={router} />
  const app = <QueryClientProvider client={client}>{page}</QueryClientProvider>
  return { router, client, ...render(withTexts(app)) }
}

const labelOf = (item: Element) => item.getAttribute('aria-label')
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
const replying = (json: unknown) => () => Response.json(json)
const noContent = () => new Response(null, { status: 204 })
const ANSWERS = {
  'GET /me/collection': () => Response.json(collectionOf(AMBER, ownedBeer({ id: 'pipeau' }))),
  'PUT /me/collection/pipeau/rating': noContent,
  'DELETE /me/collection/pipeau/rating': noContent,
  'PUT /me/collection/pipeau/like': noContent,
}

function offerSharing(share: Navigator['share'] | undefined) {
  Object.defineProperty(navigator, 'share', { value: share, configurable: true })
}

const openMenu = async () =>
  userEvent.click(await screen.findByRole('button', { name: 'Plus d’actions' }))

const ABOUT_UNITS = 'En savoir plus : Unités d’alcool'

const TOTALS = { memberCount: 48, ratingCount: 41, averageRating: 4.1, likeCount: 23 }

function openPipeauWith(change: Parameters<typeof catalogBeerWith>[0]) {
  stubApi({ ...ANSWERS, 'GET /beers/pipeau': () => Response.json(catalogBeerWith(change)) })
  return open('/app/collection/pipeau')
}

describe('BeerPage', () => {
  beforeEach(() => {
    keepLanguageChoice('fr')
    stubApi(ANSWERS)
  })

  afterEach(() => {
    vi.unstubAllGlobals()
    offerSharing(undefined)
  })

  it.each(['/app/collection/pipeau', '/app/collection/postiche'])(
    'tells the story of the beer on %s, and leads to its brewery',
    async (address) => {
      const info: BeerInfo = {
        brewery: { id: 'factice', name: 'Brasserie de la Factice', country: 'be' },
        story: { french: 'Née un soir de carnaval.', english: 'Born on a carnival night.' },
      }
      stubApi({
        ...ANSWERS,
        'GET /beers/pipeau': () => Response.json(catalogBeerWith({ info })),
        'GET /beers/postiche': () => Response.json(catalogBeerWith({ id: 'postiche', info })),
      })
      const { container } = open(address)
      expect(await screen.findByText('Née un soir de carnaval.')).toBeInTheDocument()
      expect(screen.getByRole('heading', { name: 'La bière' })).toBeInTheDocument()
      expect(
        screen.getByRole('link', { name: 'Brasserie de la Factice Belgique' }),
      ).toHaveAttribute('href', '/app/breweries/factice')
      expect(await axe(container)).toHaveNoViolations()
    },
  )

  it('offers to photograph the beer that has no photo', async () => {
    stubApi({
      ...ANSWERS,
      'GET /me/collection': () =>
        Response.json(
          collectionOf(ownedBeer({ missingPhotos: ['bottle33'] }), ownedBeer({ id: 'pipeau' })),
        ),
    })
    const { container } = open('/app/collection/postiche')
    expect(await screen.findByRole('link', { name: 'Il manque sa photo' })).toHaveAttribute(
      'href',
      '/app/collection/postiche/formats/bottle33/photo',
    )
    expect(await axe(container)).toHaveNoViolations()
    cleanup()
    open('/app/collection/pipeau')
    expect(await screen.findByRole('heading', { level: 1 })).toBeInTheDocument()
    expect(screen.queryByRole('link', { name: 'Il manque sa photo' })).not.toBeInTheDocument()
  })

  it('asks for the only info that the page misses in one touch', async () => {
    stubApi({
      ...ANSWERS,
      'GET /me/collection': () =>
        Response.json(collectionOf(ownedBeer({ color: null, awaitedFields: ['color'] }))),
    })
    open('/app/collection/postiche')
    await userEvent.click(await screen.findByRole('button', { name: 'Il manque sa couleur' }))
    expect(screen.getByRole('dialog', { name: 'Quelle est sa couleur ?' })).toBeInTheDocument()
  })

  it('says what the page of the beer misses, and nothing on a complete page', async () => {
    const incomplete = ownedBeer({
      style: null,
      color: null,
      alcoholByVolume: null,
      missingPhotos: ['bottle33'],
      awaitedFields: ['style', 'color', 'alcoholByVolume'],
    })
    stubApi({
      ...ANSWERS,
      'GET /me/collection': () =>
        Response.json(collectionOf(incomplete, ownedBeer({ id: 'pipeau' }))),
    })
    const { container } = open('/app/collection/postiche')
    const summary = await screen.findByRole('button', {
      name: 'Il manque son degré, sa couleur, son style et sa photo',
    })
    expect(screen.queryByRole('list', { name: 'Il manque' })).not.toBeInTheDocument()
    await userEvent.click(summary)
    const missing = screen.getByRole('list', { name: 'Il manque' })
    expect(
      within(missing)
        .getAllByRole('button')
        .map(({ textContent }) => textContent),
    ).toEqual(['Son degré', 'Sa couleur', 'Son style'])
    expect(within(missing).getByRole('link', { name: 'Sa photo' })).toHaveAttribute(
      'href',
      '/app/collection/postiche/formats/bottle33/photo',
    )
    await userEvent.click(screen.getByRole('button', { name: 'En savoir plus : Il manque' }))
    expect(screen.getByText(/tu gagnes des XP/)).toBeInTheDocument()
    expect(await axe(container)).toHaveNoViolations()
    cleanup()
    open('/app/collection/pipeau')
    expect(await screen.findByRole('heading', { level: 1 })).toBeInTheDocument()
    expect(screen.queryByText(/Il manque/)).not.toBeInTheDocument()
  })

  it('offers to photograph the shown format only, once another one has its photo', async () => {
    stubApi({
      ...ANSWERS,
      'GET /me/collection': () =>
        Response.json(
          collectionOf(
            ownedBeer({
              name: 'Bobard Ambré',
              formats: formats(['can50', 50, '14'], ['bottle33', 33, '16']),
              ownPhotos: [{ format: 'can50', address: '/can50' }],
              missingPhotos: ['bottle33'],
            }),
          ),
        ),
    })
    const { container } = open('/app/collection/postiche')
    const shownPhoto = () => container.querySelector('image')?.getAttribute('href')
    const link = { name: 'Il manque la photo de ce format' }
    await screen.findByRole('heading', { level: 1 })
    expect(shownPhoto()).toBe('/can50')
    expect(screen.queryByRole('link', link)).not.toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Bouteille 33 cl' }))
    expect(shownPhoto()).toBeUndefined()
    expect(screen.getByRole('link', link)).toHaveAttribute(
      'href',
      '/app/collection/postiche/formats/bottle33/photo',
    )
  })

  it('tells the member that their photo is to take again, on its format only', async () => {
    stubApi({
      ...ANSWERS,
      'GET /me/collection': () =>
        Response.json(
          collectionOf(
            ownedBeer({
              name: 'Bobard Ambré',
              formats: formats(['can50', 50, '14'], ['bottle33', 33, '16']),
              ownPhotos: [
                { format: 'can50', address: '/can50' },
                { format: 'bottle33', address: '/bottle33' },
              ],
              missingPhotos: ['can50'],
            }),
          ),
        ),
    })
    const { container } = open('/app/collection/postiche')
    await userEvent.click(await screen.findByRole('button', { name: 'À reprendre' }))
    const sheet = screen.getByRole('dialog', { name: 'Ta photo est à reprendre' })
    expect(within(sheet).getByText(/il n’y a que toi qui vois celle-ci/)).toBeInTheDocument()
    expect(within(sheet).getByRole('link', { name: 'Reprendre la photo' })).toHaveAttribute(
      'href',
      '/app/collection/postiche/formats/can50/photo',
    )
    expect(container.querySelector('image')).toHaveAttribute('href', '/can50')
    expect(screen.queryByText(/Il manque/)).not.toBeInTheDocument()
    expect(await axe(container)).toHaveNoViolations()
    await userEvent.click(within(sheet).getByRole('button', { name: 'Fermer' }))
    await userEvent.click(screen.getByRole('button', { name: 'Bouteille 33 cl' }))
    expect(screen.queryByRole('button', { name: 'À reprendre' })).not.toBeInTheDocument()
  })

  it('shows the format of its address, which follows the chosen one', async () => {
    const { router } = open('/app/collection/la-factice-ambree?format=bottle25')
    const chosen = { pressed: true, name: /cl$/ }
    expect(await screen.findByRole('button', chosen)).toHaveAccessibleName('Bouteille 25 cl')
    await userEvent.click(screen.getByRole('button', { name: 'Bouteille 75 cl' }))
    expect(screen.getByRole('button', chosen)).toHaveAccessibleName('Bouteille 75 cl')
    expect(router.state.location.search).toBe('?format=bottle75')
  })

  it('leaves out the story or the brewery that nobody knows', async () => {
    const story = { french: 'Une blague.', english: 'A joke.' }
    const brewery = { id: 'factice', name: 'Brasserie de la Factice', country: 'be' } as const
    stubApi({
      ...ANSWERS,
      'GET /beers/pipeau': () => Response.json(catalogBeerWith({ info: { brewery: null, story } })),
      'GET /beers/postiche': () =>
        Response.json(catalogBeerWith({ id: 'postiche', info: { brewery, story: null } })),
    })
    const { unmount } = open('/app/collection/pipeau')
    expect(await screen.findByText('Une blague.')).toBeInTheDocument()
    expect(screen.queryByRole('link', { name: /Brasserie/ })).not.toBeInTheDocument()
    unmount()
    open('/app/collection/postiche')
    expect(await screen.findByRole('link', { name: /Brasserie/ })).toBeInTheDocument()
    expect(screen.queryByText('Une blague.')).not.toBeInTheDocument()
  })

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

  it('shows one format in large, and the others on demand', async () => {
    const { container } = open('/app/collection/la-factice-ambree')
    expect(await screen.findByRole('heading', { name: 'La Factice Ambrée' })).toHaveFocus()
    expect(await screen.findByRole('button', { name: 'Ambrée' })).toBeInTheDocument()
    expect(screen.getByText('Ambrée, 6 %')).toBeInTheDocument()
    expect(screen.getByText('Scannée le 14 décembre')).toBeInTheDocument()
    expect(screen.getByText('1,6 unité d’alcool')).toBeInTheDocument()
    const choice = within(screen.getByRole('group', { name: 'Tes formats' }))
    expect(choice.getAllByRole('button').map((chip) => chip.getAttribute('aria-label'))).toEqual([
      'Bouteille 25 cl',
      'Bouteille 33 cl',
      'Bouteille 75 cl',
    ])
    expect(choice.getByRole('button', { name: 'Bouteille 33 cl', pressed: true })).toBeVisible()
    await userEvent.click(choice.getByRole('button', { name: 'Bouteille 75 cl' }))
    expect(choice.getByRole('button', { name: 'Bouteille 75 cl', pressed: true })).toBeVisible()
    expect(screen.getByText('Scannée le 19 décembre')).toBeInTheDocument()
    expect(screen.queryByText(/14 décembre/)).not.toBeInTheDocument()
    expect(screen.getByText('3,6 unités d’alcool')).toBeInTheDocument()
    expect(await axe(container)).toHaveNoViolations()
  })

  it.each([
    {
      fact: 'Blonde',
      explained: /^Une bière faite avec des céréales séchées doucement/,
      address: '/app/collection?filters=blonde',
    },
    {
      fact: 'Lager',
      explained: /^Une bière qui fermente au froid/,
      address: '/app/collection?filters=lager',
    },
  ])('tells what $fact means over my beer, then leads to my others', async (shown) => {
    const { container } = open('/app/collection/pipeau')
    const facts = within(await screen.findByRole('list', { name: 'Couleur, style et degré' }))
    await userEvent.click(facts.getByRole('button', { name: shown.fact }))
    const sheet = within(screen.getByRole('dialog', { name: shown.fact }))
    expect(sheet.getByText(shown.explained)).toBeVisible()
    expect(sheet.getByRole('heading', { name: 'D’où ça vient' })).toBeVisible()
    expect(sheet.getByRole('link', { name: 'Voir dans ma collection' })).toHaveAttribute(
      'href',
      shown.address,
    )
    expect(await axe(container)).toHaveNoViolations()
    await userEvent.click(sheet.getByRole('button', { name: 'Fermer' }))
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })

  it.each([
    { fact: 'Ambrée', explained: /^Une bière cuivrée/ },
    { fact: 'Triple', explained: /^Une bière blonde et forte/ },
  ])('tells what $fact means over a beer that I do not have', async ({ fact, explained }) => {
    stubApi({
      ...ANSWERS,
      'GET /beers/postiche': () => Response.json(catalogBeerWith({ style: 'tripel' })),
    })
    open('/app/collection/postiche')
    expect(await screen.findByText('Ambrée, triple, 7,8 %')).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: fact }))
    const sheet = within(screen.getByRole('dialog', { name: fact }))
    expect(sheet.getByText(explained)).toBeVisible()
    expect(sheet.queryByRole('link')).not.toBeInTheDocument()
  })

  it('tells what the strength means, then leads to the facts about alcohol', async () => {
    open('/app/collection/la-factice-ambree')
    await userEvent.click(await screen.findByRole('button', { name: /^6\s% d’alcool$/ }))
    const sheet = within(screen.getByRole('dialog', { name: 'Le degré' }))
    expect(sheet.getByText(/^C’est la part d’alcool dans la bière/)).toBeVisible()
    expect(sheet.getByRole('heading', { name: 'Ce qui rend une bière forte' })).toBeVisible()
    expect(sheet.getByRole('heading', { name: 'Sans alcool' })).toBeVisible()
    expect(sheet.getByRole('link', { name: 'Repères sur l’alcool' })).toHaveAttribute(
      'href',
      '/app/tools',
    )
  })

  it('tells where a taste comes from and where to find it', async () => {
    const tasteProfile = {
      members: 12,
      bitter: 4,
      sweet: null,
      sour: null,
      fruity: null,
      roasted: null,
    }
    openPipeauWith({ tasteProfile })
    await userEvent.click(await screen.findByRole('button', { name: 'Amère' }))
    const sheet = within(screen.getByRole('dialog', { name: 'Le goût amer' }))
    expect(sheet.getByText(/^Ce goût vient du houblon/)).toBeVisible()
    expect(sheet.getByRole('heading', { name: 'Où le retrouver' })).toBeVisible()
    expect(sheet.getByText(/^Surtout dans les IPA/)).toBeVisible()
  })

  it.each(['pipeau', 'la-factice-ambree'])(
    'tells what a format changes in a sheet that closes, beside the formats of %s',
    async (beer) => {
      open(`/app/collection/${beer}`)
      await userEvent.click(
        await screen.findByRole('button', { name: 'En savoir plus : Les formats' }),
      )
      const sheet = within(screen.getByRole('dialog', { name: 'Les formats' }))
      expect(sheet.getByText(/une odeur de putois/)).toBeVisible()
      expect(sheet.getByRole('heading', { name: 'La quantité' })).toBeVisible()
      expect(sheet.getByRole('heading', { name: 'D’où ça vient' })).toBeVisible()
      await userEvent.click(sheet.getByRole('button', { name: 'Fermer' }))
      expect(screen.queryByRole('dialog', { name: 'Les formats' })).not.toBeInTheDocument()
    },
  )

  it('shows the formats still to find among mine, the smallest first', async () => {
    stubApi({
      ...ANSWERS,
      'GET /me/collection': () =>
        Response.json(
          collectionOf(
            ownedBeer({
              formats: formats(['bottle75', 75, '14'], ['bottle25', 25, '16']),
              knownFormats: ['bottle25', 'bottle33', 'can50', 'bottle75'],
            }),
          ),
        ),
    })
    const { container } = open('/app/collection/postiche')
    const choice = within(await screen.findByRole('group', { name: 'Tes formats' }))
    expect([...screen.getByRole('group', { name: 'Tes formats' }).children].map(labelOf)).toEqual([
      'Bouteille 25 cl',
      'Bouteille 33 cl, à trouver',
      'Canette 50 cl, à trouver',
      'Bouteille 75 cl',
    ])
    expect(choice.getAllByRole('button')).toHaveLength(2)
    expect(choice.getByRole('button', { name: 'Bouteille 75 cl', pressed: true })).toBeVisible()
    expect(await screen.findByText('2 formats sur 4')).toBeInTheDocument()
    expect(await axe(container)).toHaveNoViolations()
  })

  it('shows what is left to find even when I have a single format', async () => {
    stubApi({
      ...ANSWERS,
      'GET /me/collection': () =>
        Response.json(collectionOf(ownedBeer({ knownFormats: ['bottle33', 'can50'] }))),
    })
    open('/app/collection/postiche')
    expect(await screen.findByText('1 format sur 2')).toBeInTheDocument()
    expect(screen.getByRole('img', { name: 'Canette 50 cl, à trouver' })).toBeInTheDocument()
  })

  it('rewards the member who has every format', async () => {
    open('/app/collection/la-factice-ambree')
    expect(await screen.findByText('Tous les formats !')).toBeInTheDocument()
    expect(screen.queryByText(/ sur 3/)).not.toBeInTheDocument()
  })

  it('offers no choice for a single format', async () => {
    open('/app/collection/pipeau')
    expect(await screen.findByText('Bouteille 33 cl')).toBeInTheDocument()
    expect(screen.queryByRole('group', { name: 'Tes formats' })).not.toBeInTheDocument()
    expect(screen.queryByText('Tous les formats !')).not.toBeInTheDocument()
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
    expect(await screen.findByText('Bouteille 33 cl')).toBeInTheDocument()
    expect(screen.queryByText(/unité/)).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: ABOUT_UNITS })).not.toBeInTheDocument()
  })

  it('says that a beer without alcohol holds no unit', async () => {
    const beer = ownedBeer({ alcoholByVolume: 0 })
    stubApi({ 'GET /me/collection': () => Response.json(collectionOf(beer)) })
    open('/app/collection/postiche')
    expect(await screen.findByText(/, 0 %$/)).toBeInTheDocument()
    expect(await screen.findByText('0 unité d’alcool')).toBeInTheDocument()
  })

  it('rates, refines to a half, then removes the rating', async () => {
    open('/app/collection/pipeau')
    const rating = await screen.findByRole('slider', { name: 'Ta note' })
    expect(rating).toHaveAttribute('aria-valuetext', 'pas encore notée')
    const fourth = document.querySelector('[data-star="4"]')
    await userEvent.click(fourth as Element)
    expect(rating).toHaveAttribute('aria-valuetext', '4 sur 5')
    await userEvent.click(document.querySelector('[data-star="4"]') as Element)
    expect(rating).toHaveAttribute('aria-valuetext', '3,5 sur 5')
    await openMenu()
    await userEvent.click(screen.getByRole('button', { name: 'Retirer ma note' }))
    expect(rating).toHaveAttribute('aria-valuetext', 'pas encore notée')
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
  })

  it('offers to remove a rating only once there is one', async () => {
    open('/app/collection/pipeau')
    await openMenu()
    expect(screen.queryByRole('button', { name: 'Retirer ma note' })).not.toBeInTheDocument()
  })

  it('likes the beer', async () => {
    open('/app/collection/pipeau')
    const like = await screen.findByRole('button', { name: 'Aimer cette bière' })
    await userEvent.click(like)
    expect(like).toHaveAttribute('aria-pressed', 'true')
  })

  it('offers to suggest a change', async () => {
    open('/app/collection/pipeau')
    await openMenu()
    expect(screen.getByRole('link', { name: 'Proposer un changement' })).toHaveAttribute(
      'href',
      '/app/collection/pipeau/change?format=bottle33',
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
    expect(
      await screen.findByRole('link', { name: 'Changer le format canette 50 cl' }),
    ).toHaveAttribute('href', '/app/collection/postiche/formats/can50')
    await userEvent.click(screen.getByRole('button', { name: 'Bouteille 33 cl' }))
    expect(screen.queryByRole('link', { name: /Changer le format/ })).not.toBeInTheDocument()
  })

  it('writes the first day of a month in full', async () => {
    const beer = ownedBeer({ formats: formats(['can50', 50, '01']) })
    stubApi({ 'GET /me/collection': () => Response.json(collectionOf(beer)) })
    open('/app/collection/postiche')
    expect(await screen.findByText('Scannée le 1er décembre')).toBeInTheDocument()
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
    expect(await screen.findByText('Chargement')).toBeInTheDocument()
    expect(await axe(container)).toHaveNoViolations()
    await userEvent.click(screen.getByRole('button', { name: 'Retour' }))
    expect(router.state.location.pathname).toBe('/app/collection')
  })

  it.each([null, 4])(
    'puts my rating, then the beer, before the friends, when it is %s',
    async (rating) => {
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
      expect(titles).toEqual(['Ta note', 'La bière', 'Lucas l’a aussi'])
    },
  )

  it.each([
    [['Inès'], 'Inès a trinqué à ta découverte'],
    [['Inès', 'Zoé', 'Tom'], 'Inès, Zoé et Tom ont trinqué à ta découverte'],
  ])('tells %j cheered my beer', async (cheers, text) => {
    stubApi({
      ...ANSWERS,
      'GET /beers/pipeau': () => Response.json(catalogBeerWith({ cheers })),
    })
    const { container } = open('/app/collection/pipeau')
    expect(await screen.findByText(text)).toBeInTheDocument()
    expect(await axe(container)).toHaveNoViolations()
  })

  it('names nobody before the first cheer and the first member who completes the page', async () => {
    stubApi({
      ...ANSWERS,
      'GET /beers/pipeau': () =>
        Response.json(catalogBeerWith({ friends: [friendWithBeer({ username: 'Lucas' })] })),
    })
    open('/app/collection/pipeau')
    await screen.findByRole('heading', { name: 'Lucas l’a aussi' })
    expect(screen.queryByText(/trinqué/)).not.toBeInTheDocument()
    expect(screen.queryByText(/Complétée/)).not.toBeInTheDocument()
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

  it('shows the first friends who have the beer, and all of them on demand', async () => {
    const friends = Array.from({ length: 9 }, (_, place) =>
      friendWithBeer({ username: `Lucas${place}` }),
    )
    stubApi({
      ...ANSWERS,
      'GET /beers/pipeau': () => Response.json(catalogBeerWith({ friends })),
    })
    const { container } = open('/app/collection/pipeau')
    const row = within(await screen.findByRole('list', { name: '9 amis l’ont aussi' }))
    expect(row.getAllByRole('link')).toHaveLength(8)
    await userEvent.click(screen.getByRole('button', { name: 'Tout voir : 9 amis l’ont aussi' }))
    const sheet = within(screen.getByRole('dialog', { name: '9 amis l’ont aussi' }))
    expect(sheet.getAllByRole('link')).toHaveLength(9)
    expect(await axe(container)).toHaveNoViolations()
  })

  it('names two of the members who raised a glass when they are many', async () => {
    stubApi({
      ...ANSWERS,
      'GET /beers/pipeau': () =>
        Response.json(catalogBeerWith({ cheers: ['Lucas', 'Manon', 'Zoé', 'Hugo'] })),
    })
    open('/app/collection/pipeau')
    expect(
      await screen.findByText('Lucas, Manon et 2 autres ont trinqué à ta découverte'),
    ).toBeInTheDocument()
  })

  it.each([
    [['Lucas'], 'Complétée par Lucas'],
    [['Lucas', 'Inès'], 'Complétée par Lucas et Inès'],
    [['Lucas', 'Inès', 'Tom', 'Zoé'], 'Complétée par Lucas, Inès et 2 autres'],
  ])('names %j, who completed the page', async (completedBy, text) => {
    stubApi({
      ...ANSWERS,
      'GET /beers/pipeau': () => Response.json(catalogBeerWith({ completedBy })),
    })
    const { container } = open('/app/collection/pipeau')
    expect(await screen.findByText(text)).toBeInTheDocument()
    expect(await axe(container)).toHaveNoViolations()
  })

  it('names who completed the page of a beer that I do not have', async () => {
    stubApi({
      ...ANSWERS,
      'GET /me/collection': () => Response.json(collectionOf()),
      'GET /beers/pipeau': () => Response.json(catalogBeerWith({ completedBy: ['Lucas'] })),
    })
    open('/app/collection/pipeau')
    expect(await screen.findByText('Complétée par Lucas')).toBeInTheDocument()
  })

  it('counts all the members', async () => {
    const { container } = openPipeauWith({
      totals: TOTALS,
    })
    const totals = within(await screen.findByRole('list', { name: 'Tous les membres' }))
    expect(totals.getAllByRole('listitem').map((total) => total.textContent)).toEqual([
      '4,1 41 notes',
      '23',
      '48',
    ])
    expect(totals.getByRole('img', { name: '23 j’aime' })).toBeInTheDocument()
    expect(totals.getByRole('img', { name: '48 l’ont' })).toBeInTheDocument()
    expect(await axe(container)).toHaveNoViolations()
  })

  it('leaves out the totals that would tell who gave them', async () => {
    openPipeauWith({
      totals: { memberCount: 2, ratingCount: 0, averageRating: null, likeCount: null },
    })
    const totals = within(await screen.findByRole('list', { name: 'Tous les membres' }))
    expect(totals.getAllByRole('listitem').map((total) => total.textContent)).toEqual(['2'])
  })

  it('does not count a single member', async () => {
    openPipeauWith({
      friends: [friendWithBeer({ username: 'Lucas' })],
      totals: { memberCount: 1, ratingCount: 0, averageRating: null, likeCount: null },
    })
    await screen.findByRole('heading', { name: 'Lucas l’a aussi' })
    expect(screen.queryByRole('list', { name: 'Tous les membres' })).not.toBeInTheDocument()
  })

  it('gathers the friends, the cheers and all the members under one title', async () => {
    openPipeauWith({
      friends: [friendWithBeer({ username: 'Lucas' })],
      cheers: ['Inès'],
      totals: TOTALS,
    })
    const around = within(await screen.findByRole('region', { name: 'Lucas l’a aussi' }))
    expect(around.getByRole('link', { name: /^Lucas/ })).toBeInTheDocument()
    expect(around.getByText('Inès a trinqué à ta découverte')).toBeInTheDocument()
    expect(around.getByRole('list', { name: 'Tous les membres' })).toBeInTheDocument()
  })

  it('does not speak of all the members when only a toast is there', async () => {
    openPipeauWith({
      cheers: ['Inès'],
      totals: { memberCount: 1, ratingCount: 0, averageRating: null, likeCount: null },
    })
    const around = within(await screen.findByRole('region', { name: 'Chez tes amis' }))
    expect(around.getByText('Inès a trinqué à ta découverte')).toBeInTheDocument()
  })

  it('waits for the friends to describe the beer, so that nothing moves under the finger', async () => {
    stubApi({ ...ANSWERS, 'GET /beers/pipeau': () => new Promise<Response>(() => undefined) })
    open('/app/collection/pipeau')
    await screen.findByRole('heading', { name: 'Ta note' })
    expect(screen.queryByRole('heading', { name: 'La bière' })).not.toBeInTheDocument()
  })

  it('names the members when no friend has the beer', async () => {
    openPipeauWith({
      totals: TOTALS,
    })
    expect(await screen.findByRole('heading', { name: 'Tous les membres' })).toBeInTheDocument()
  })

  it('shares the link of the beer', async () => {
    const share = vi.fn<Navigator['share']>().mockResolvedValue()
    offerSharing(share)
    stubApi({ ...ANSWERS, 'GET /beers/pipeau': () => Response.json(catalogBeerWith()) })
    open('/app/collection/pipeau')
    await openMenu()
    await userEvent.click(await screen.findByRole('button', { name: 'Partager' }))
    expect(share).toHaveBeenCalledExactlyOnceWith({
      title: 'Postiche',
      url: 'http://localhost:3000/beers/pipeau',
    })
  })

  it('shares a beer that is not in the collection, then closes the menu', async () => {
    const share = vi.fn<Navigator['share']>().mockResolvedValue()
    offerSharing(share)
    stubApi({
      ...ANSWERS,
      'GET /beers/sornette': () =>
        Response.json(catalogBeerWith({ id: 'sornette', name: 'Sornette' })),
    })
    open('/app/collection/sornette')
    await openMenu()
    const menu = within(screen.getByRole('dialog', { name: 'Sornette' }))
    await userEvent.click(menu.getByRole('button', { name: 'Partager' }))
    expect(share).toHaveBeenCalledExactlyOnceWith({
      title: 'Sornette',
      url: 'http://localhost:3000/beers/sornette',
    })
    await userEvent.click(menu.getByRole('button', { name: 'Fermer' }))
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
  })

  it('offers the link to copy when the phone refuses to share', async () => {
    offerSharing(vi.fn<Navigator['share']>().mockRejectedValue(new Error('refused')))
    stubApi({ ...ANSWERS, 'GET /beers/pipeau': () => Response.json(catalogBeerWith()) })
    const user = userEvent.setup()
    open('/app/collection/pipeau')
    await openMenu()
    const share = await screen.findByRole('button', { name: 'Partager' })
    expect(screen.queryByRole('button', { name: 'Copier le lien' })).not.toBeInTheDocument()
    await user.click(share)
    vi.spyOn(navigator.clipboard, 'writeText').mockRejectedValueOnce(new Error('refused'))
    await user.click(await screen.findByRole('button', { name: 'Copier le lien' }))
    expect(await screen.findByText('Le lien n’a pas été copié. Réessaie.')).toBeInTheDocument()
  })

  it('counts my rating among those of all the members', async () => {
    let ratingCount = 2
    stubApi({
      ...ANSWERS,
      'PUT /me/collection/pipeau/rating': () => {
        ratingCount = 3
        return noContent()
      },
      'GET /beers/pipeau': () =>
        Response.json(
          catalogBeerWith({
            totals: { memberCount: 3, ratingCount, averageRating: 4, likeCount: 0 },
          }),
        ),
    })
    open('/app/collection/pipeau')
    expect(await screen.findByText('2 notes')).toBeInTheDocument()
    await userEvent.click(document.querySelector('[data-star="4"]') as Element)
    expect(await screen.findByText('3 notes')).toBeInTheDocument()
  })

  it('copies the link where the phone cannot share', async () => {
    stubApi({
      ...ANSWERS,
      'GET /beers/sornette': () => Response.json(catalogBeerWith({ id: 'sornette' })),
    })
    const user = userEvent.setup()
    open('/app/collection/sornette')
    await openMenu()
    await user.click(screen.getByRole('button', { name: 'Copier le lien' }))
    expect(await screen.findByText('Lien copié')).toBeInTheDocument()
    expect(await navigator.clipboard.readText()).toBe('http://localhost:3000/beers/sornette')
  })

  it('does not share a beer that nobody has checked yet', async () => {
    const requests = stubApi({
      ...ANSWERS,
      'GET /beers/pipeau': () => Response.json(catalogBeerWith({ isChecked: false })),
      'GET /beers/sornette': () => Response.json(catalogBeerWith({ isChecked: false })),
    })
    const { router } = open('/app/collection/pipeau')
    await openMenu()
    await waitFor(() => expect(requests.map(({ route }) => route)).toContain('GET /beers/pipeau'))
    expect(screen.queryByRole('button', { name: /Partager|Copier/ })).not.toBeInTheDocument()
    await act(() => router.navigate('/app/collection/sornette'))
    await screen.findByRole('heading', { name: 'Pipeau', level: 1 })
    expect(screen.queryByRole('button', { name: 'Plus d’actions' })).not.toBeInTheDocument()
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
    const choice = within(screen.getByRole('group', { name: 'Les formats de tes amis' }))
    expect(screen.getByText('2,1 unités d’alcool')).toBeInTheDocument()
    await userEvent.click(choice.getByRole('button', { name: 'Canette 50 cl' }))
    expect(screen.getByText('3,1 unités d’alcool')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /Pas dans ta collection/ })).toHaveAttribute(
      'href',
      '/app/scan',
    )
    const friends = within(screen.getByRole('list', { name: 'Chez tes amis' }))
    expect(friends.getAllByRole('link')).toHaveLength(2)
    expect(screen.queryByRole('slider')).not.toBeInTheDocument()
    expect(await axe(container)).toHaveNoViolations()
  })

  it('tells what a beer that I do not have is before who has it', async () => {
    stubApi({
      ...ANSWERS,
      'GET /beers/dubbel': () =>
        Response.json(catalogBeerWith({ friends: [friendWithBeer({ username: 'Lucas' })] })),
    })
    open('/app/collection/dubbel')
    await screen.findByRole('heading', { name: 'Chez tes amis' })
    const titles = screen.getAllByRole('heading', { level: 2 }).map((title) => title.textContent)
    expect(titles).toEqual(['La bière', 'Chez tes amis'])
  })

  it('says what is still to learn about a beer that nobody found yet', async () => {
    const brewery = { id: 'fable', name: 'Brasserie de la Fable', country: 'be' as const }
    stubApi({
      ...ANSWERS,
      'GET /beers/sornette': () =>
        Response.json(
          catalogBeerWith({
            id: 'sornette',
            name: 'Sornette',
            color: null,
            alcoholByVolume: null,
            isToFind: true,
            info: { brewery, story: null },
          }),
        ),
    })
    const { container } = open('/app/collection/sornette')
    const mystery = within(await screen.findByRole('region', { name: 'Encore un mystère' }))
    expect(mystery.getAllByRole('listitem').map((fact) => fact.textContent)).toEqual([
      'Photo?',
      'Couleur?',
      'Style?',
      'Degré?',
    ])
    expect(screen.getByRole('heading', { name: 'Sornette', level: 1 })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /^Brasserie de la Fable/ })).toBeInTheDocument()
    expect(await axe(container)).toHaveNoViolations()
  })

  it('keeps the mystery for the beers that nobody found', async () => {
    stubApi({
      ...ANSWERS,
      'GET /beers/sornette': () =>
        Response.json(catalogBeerWith({ id: 'sornette', name: 'Sornette' })),
    })
    open('/app/collection/sornette')
    expect(await screen.findByRole('heading', { name: 'Sornette', level: 1 })).toBeInTheDocument()
    expect(screen.queryByText('Encore un mystère')).not.toBeInTheDocument()
  })

  it('hides the name of a beer that nobody checked, and says why to the member who asks', async () => {
    stubApi({
      ...ANSWERS,
      'GET /beers/sornette': () =>
        Response.json(
          catalogBeerWith({
            id: 'sornette',
            name: null,
            isChecked: false,
            friends: [friendWithBeer({ username: 'Lucas', formats: ['bottle33'] })],
          }),
        ),
    })
    const { container } = open('/app/collection/sornette')
    const title = await screen.findByRole('heading', { name: 'Bière en vérification', level: 1 })
    expect(title).toHaveFocus()
    expect(screen.queryByRole('button', { name: 'Plus d’actions' })).not.toBeInTheDocument()
    await userEvent.click(
      screen.getByRole('button', { name: 'En savoir plus : Bière en vérification' }),
    )
    expect(screen.getByText(/Tu verras son nom/)).toBeInTheDocument()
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
    expect(screen.queryByText(/unité/)).not.toBeInTheDocument()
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

  it('says that a beer left the catalog, even one that the phone still knows', async () => {
    let answer = replying(catalogBeerWith({ name: 'Sornette' }))
    stubApi({ ...ANSWERS, 'GET /beers/sornette': () => answer() })
    const { client } = open('/app/collection/sornette')
    await screen.findByRole('heading', { name: 'Sornette' })
    answer = refusal(404, 'unknownBeer')
    await act(() => client.invalidateQueries())
    expect(await screen.findByText('Cette bière n’est plus au catalogue')).toBeInTheDocument()
  })

  it('says when what the others think of my beer comes from memory', async () => {
    let answer = replying(catalogBeerWith({ friends: [friendWithBeer()] }))
    stubApi({ ...ANSWERS, 'GET /beers/pipeau': () => answer() })
    const { client } = open('/app/collection/pipeau')
    await screen.findByText('Lucas')
    expect(screen.queryByText(/De mémoire/)).not.toBeInTheDocument()
    answer = refusal(400, 'unexpected')
    await act(() => client.invalidateQueries({ queryKey: ['beers'] }))
    expect(await screen.findByText(/De mémoire/)).toBeInTheDocument()
  })

  it('says when the collection cannot be read', async () => {
    stubApi({ 'GET /me/collection': refusal(500, 'unexpected') })
    open('/app/collection/pipeau')
    expect(await screen.findByRole('alert')).toHaveTextContent('Ça n’a pas marché')
  })

  it('keeps a beer that I would like to taste, then forgets it', async () => {
    const wishable = catalogBeerWith({ id: 'postiche', name: 'Postiche' })
    let beer = wishable
    const answerThen = (isWished: boolean) => () => {
      beer = { ...wishable, isWished }
      return noContent()
    }
    const requests = stubApi({
      ...ANSWERS,
      'GET /beers/postiche': () => Response.json(beer),
      'PUT /me/wishes/postiche': answerThen(true),
      'DELETE /me/wishes/postiche': answerThen(false),
    })
    const { container } = open('/app/collection/postiche')
    await userEvent.click(await screen.findByRole('button', { name: 'J’aimerais la goûter' }))
    const wished = await screen.findByRole('button', { name: 'Dans ta liste d’envies' })
    expect(await axe(container)).toHaveNoViolations()
    await userEvent.click(wished)
    expect(await screen.findByRole('button', { name: 'J’aimerais la goûter' })).toBeInTheDocument()
    const changes = requests.map(({ route }) => route).filter((route) => !route.startsWith('GET'))
    expect(changes).toEqual(['PUT /me/wishes/postiche', 'DELETE /me/wishes/postiche'])
  })

  it('says when the wish was not kept, and lets me try again', async () => {
    let answer = refusal(500, 'unexpected')
    stubApi({
      ...ANSWERS,
      'GET /beers/postiche': () => Response.json(catalogBeerWith({ id: 'postiche' })),
      'PUT /me/wishes/postiche': () => answer(),
    })
    open('/app/collection/postiche')
    const wish = await screen.findByRole('button', { name: 'J’aimerais la goûter' })
    await userEvent.click(wish)
    expect(await screen.findByRole('alert')).toHaveTextContent('Ça n’a pas marché')
    answer = noContent
    await userEvent.click(wish)
    await waitFor(() => expect(screen.queryByRole('alert')).not.toBeInTheDocument())
  })

  it('does not offer to wish for a beer that I have', async () => {
    stubApi({ ...ANSWERS, 'GET /beers/pipeau': () => Response.json(catalogBeerWith()) })
    open('/app/collection/pipeau')
    expect(await screen.findByRole('heading', { name: 'Ta note' })).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'J’aimerais la goûter' })).not.toBeInTheDocument()
  })

  it('tells who sent a beer that I do not have', async () => {
    const sentBy = [sentByWith({ word: 'lookAtTheLabel' })]
    stubApi({
      ...ANSWERS,
      'GET /beers/postiche': () => Response.json(catalogBeerWith({ id: 'postiche', sentBy })),
    })
    const { container } = open('/app/collection/postiche')
    expect(await screen.findByText('Envoyée par Inès')).toBeInTheDocument()
    expect(screen.getByText('Regarde l’étiquette')).toBeInTheDocument()
    expect(screen.getByLabelText('note 4,5 sur 5')).toBeInTheDocument()
    expect(await axe(container)).toHaveNoViolations()
  })

  it('folds a long list of friends who sent the same beer', async () => {
    const sentBy = ['Inès', 'Lucas', 'Manon', 'Zoé', 'Hugo'].map((username) =>
      sentByWith({ username }),
    )
    stubApi({
      ...ANSWERS,
      'GET /beers/postiche': () => Response.json(catalogBeerWith({ id: 'postiche', sentBy })),
    })
    open('/app/collection/postiche')
    expect(await screen.findByText('Envoyée par Manon')).toBeInTheDocument()
    expect(screen.queryByText('Envoyée par Zoé')).not.toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Voir les 2 autres' }))
    expect(screen.getByText('Envoyée par Hugo')).toBeInTheDocument()
  })
})
