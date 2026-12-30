import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { axe } from 'vitest-axe'
import pileStyles from '@/features/beers/PileOfCaps.module.css'
import { collectionOf, formatWith, ownedBeer } from '@/features/collection/testBeers'
import { ownedExtra } from '@/features/extras/testExtras'
import type { CollectionAnswer, OwnAddition, OwnedExtra, Profile } from '@/shared/api/client'
import tierStyles from '@/shared/components/Cap/CapTier.module.css'
import { countsIn } from '@/shared/test/counting'
import { keepShownNumber } from '@/shared/shownNumbers'
import { heldAnswer, SAMPLE_PROFILE, stubApi } from '@/shared/test/answers'
import figureStyles from './FigurePictures.module.css'
import { openProfile, SERIES_FIGURE } from './testProfile'

const POSTICHE = ownedBeer({
  id: 'postiche',
  name: 'Postiche',
  rating: 4,
  formats: [
    { ...formatWith('bottle33'), volumeCentiliters: 33 },
    { ...formatWith('can50'), volumeCentiliters: 50 },
  ],
})
const PIPEAU = ownedBeer({ id: 'pipeau', name: 'Pipeau', color: 'brown', rating: 3 })

type OtherShelves = {
  readonly additions?: readonly OwnAddition[]
  readonly extras?: readonly OwnedExtra[]
}

function answerWith(
  collection: Partial<CollectionAnswer>,
  profile: Partial<Profile> = {},
  { additions = [], extras = [] }: OtherShelves = {},
) {
  return stubApi({
    'GET /me/extras': () => Response.json(extras),
    'GET /me/additions': () => Response.json(additions),
    'GET /me': () => Response.json({ ...SAMPLE_PROFILE, ...profile }),
    'GET /me/collection': () => Response.json({ ...collectionOf(POSTICHE, PIPEAU), ...collection }),
  })
}

describe('ProfilePage', () => {
  afterEach(() => {
    localStorage.clear()
    vi.unstubAllGlobals()
  })

  it('counts the figures that went up since the last visit', async () => {
    keepShownNumber('profileBeers', 1)
    keepShownNumber('profileFormats', 5)
    answerWith({})
    openProfile()
    expect(countsIn(await screen.findByRole('link', { name: /2 bières/ }))).toEqual(['1'])
    expect(countsIn(screen.getByRole('button', { name: /3 formats/ }))).toEqual([])
  })

  it('shows my favorites, in the order that I chose', async () => {
    answerWith({ favorites: ['pipeau', 'postiche'] })
    openProfile()
    const favorites = within(await screen.findByRole('list', { name: 'Favoris' }))
    expect(favorites.getAllByRole('link').map((link) => link.getAttribute('aria-label'))).toEqual([
      'Pipeau, bouteille 33 cl',
      'Postiche, bouteille 33 cl',
      'Choisir mes favoris',
    ])
    expect(favorites.getByRole('link', { name: 'Pipeau, bouteille 33 cl' })).toHaveAttribute(
      'href',
      '/app/collection/pipeau',
    )
    expect(screen.getByRole('link', { name: 'Changer' })).toHaveAttribute(
      'href',
      '/app/profile/favorites',
    )
  })

  it.each([
    ['a filled collection', {}],
    ['an empty collection', { beers: [] }],
  ])('sums up the beers that I sent, with %s', async (_, collection) => {
    const sent = {
      id: 'first',
      beerId: null,
      beerName: 'Postiche',
      kind: 'newBeer',
      status: 'toCheck',
      addedAt: '2026-12-01T12:00:00Z',
    } as const satisfies OwnAddition
    answerWith(
      collection,
      {},
      {
        additions: [
          sent,
          { ...sent, id: 'second', status: 'approved' },
          { ...sent, id: 'third', status: 'approved' },
          { ...sent, id: 'fourth', status: 'rejected' },
        ],
      },
    )
    openProfile()
    const link = await screen.findByRole('link', { name: /Bières ajoutées/ })
    expect(link).toHaveTextContent('1 en vérification, 2 acceptées, 1 refusée')
    expect(link).toHaveAttribute('href', '/app/profile/sent-beers')
  })

  it.each([
    ['a filled collection', {}],
    ['an empty collection', { beers: [] }],
  ])('leads to my cans without beer, with %s', async (_, collection) => {
    const names = ['Original', 'Citron', 'Myrtille', 'Abricot']
    answerWith(collection, {}, { extras: names.map((name) => ownedExtra(name)) })
    const { container } = openProfile()
    const link = await screen.findByRole('link', { name: '4 hors-\u2060série' })
    expect(link).toHaveAttribute('href', '/app/extras')
    expect(link.querySelectorAll(`.${figureStyles['can']}`)).toHaveLength(3)
    expect(await axe(container)).toHaveNoViolations()
  })

  it('leaves the series, the map and the wish list to their own tab', async () => {
    const requests = answerWith({}, {}, { extras: [ownedExtra('Citron')] })
    openProfile()
    await screen.findByRole('link', { name: '1 hors-\u2060série' })
    expect(screen.queryByRole('link', { name: /Envies|Séries|Brasseries/ })).not.toBeInTheDocument()
    expect(requests.map(({ route }) => route)).not.toEqual(
      expect.arrayContaining([expect.stringMatching(/wishes|series|breweries/)]),
    )
  })

  it('counts no can without beer as long as there are none', async () => {
    answerWith({})
    openProfile()
    expect(await screen.findByRole('link', { name: '0 hors-\u2060série' })).toHaveAttribute(
      'href',
      '/app/extras',
    )
  })

  it('keeps quiet about the beers sent as long as there are none', async () => {
    answerWith({})
    openProfile()
    await screen.findByRole('list', { name: '2 bières' })
    expect(screen.queryByRole('link', { name: /Bières ajoutées/ })).not.toBeInTheDocument()
  })

  it('asks for favorites as long as I have none', async () => {
    answerWith({ favorites: [] })
    openProfile()
    expect(
      await screen.findByRole('heading', { name: 'Choisis tes 4 favoris' }),
    ).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Choisir mes favoris' })).toHaveAttribute(
      'href',
      '/app/profile/favorites',
    )
    expect(screen.queryByRole('link', { name: 'Changer' })).not.toBeInTheDocument()
  })

  it('piles up my beers by color, the most frequent first', async () => {
    answerWith({
      beers: [
        POSTICHE,
        ...['one', 'two'].map((id) => ownedBeer({ ...PIPEAU, id })),
        ownedBeer({ id: 'unknown', color: null }),
      ],
    })
    const { container } = openProfile()
    const piles = within(await screen.findByRole('list', { name: '4 bières' }))
    expect(piles.getAllByRole('listitem').map((pile) => pile.textContent)).toEqual([
      '2 Brune',
      '1 Blonde',
      '0 Blanche',
      '0 Ambrée',
      '0 Rouge',
      '0 Noire',
      '1 Autre',
    ])
    expect(await axe(container)).toHaveNoViolations()
  })

  it('shows my piles already built, without a cap falling', async () => {
    answerWith({})
    openProfile()
    const piles = await screen.findByRole('list', { name: '2 bières' })
    expect(piles.querySelectorAll(`.${pileStyles['pile']}[aria-hidden="true"]`)).toHaveLength(6)
  })

  it('leads from a pile to the beers of its color', async () => {
    answerWith({})
    openProfile()
    const piles = within(await screen.findByRole('list', { name: '2 bières' }))
    expect(piles.getAllByRole('link').map((pile) => pile.getAttribute('href'))).toEqual([
      '/app/collection?filters=blonde',
      '/app/collection?filters=brown',
    ])
  })

  it('counts my beers, and leads to them', async () => {
    answerWith({})
    openProfile()
    expect(await screen.findByRole('link', { name: '2 bières' })).toHaveAttribute(
      'href',
      '/app/collection',
    )
  })

  it('puts my four collections on one row, and nothing about my ratings', async () => {
    answerWith({}, {}, { extras: [ownedExtra('Citron')] })
    openProfile()
    await screen.findByRole('link', { name: '1 hors-\u2060série' })
    const row = screen.getByRole('link', { name: '2 bières' }).closest('ul')
    expect([...(row?.children ?? [])].map(({ textContent }) => textContent)).toEqual([
      '2 bières',
      '3 formats',
      SERIES_FIGURE,
      expect.stringMatching(/1 hors-\u2060série$/),
    ])
  })

  it('has no figure at all with nothing collected', async () => {
    answerWith({ beers: [] })
    openProfile()
    await screen.findByRole('heading', { name: 'Pas encore de bière' })
    expect(screen.queryByRole('link', { name: /\d bières?$/ })).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /formats?$/ })).not.toBeInTheDocument()
  })

  it('opens the formats that I have, the most frequent first', async () => {
    answerWith({})
    const { container } = openProfile()
    await userEvent.click(await screen.findByRole('button', { name: '3 formats' }))
    const sheet = within(screen.getByRole('dialog', { name: '3 formats' }))
    const formats = within(sheet.getByRole('list', { name: '3 formats' }))
    expect(formats.getAllByRole('listitem').map((format) => format.textContent)).toEqual([
      '33 cl Bouteille 2',
      '50 cl Canette 1',
    ])
    expect(formats.getAllByRole('link').map((format) => format.getAttribute('href'))).toEqual([
      '/app/collection?filters=bottle33',
      '/app/collection?filters=can50',
    ])
    expect(await axe(container)).toHaveNoViolations()
    await userEvent.click(sheet.getByRole('button', { name: 'Fermer' }))
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })

  it('rounds the XP that I miss as soon as it gets long', async () => {
    const { progress } = collectionOf()
    answerWith({ progress: { ...progress, remainingExperience: 12_345 } })
    openProfile()
    expect(await screen.findByText('encore 12 k XP')).toBeInTheDocument()
  })

  it('explains my level, and what gives how much XP', async () => {
    answerWith({})
    const { container } = openProfile()
    const level = await screen.findByRole('button', {
      name: 'Niveau 5, 120 XP, encore 20\u00a0XP, capsule Argent au niveau 6',
    })
    expect(within(level).getByRole('progressbar')).toHaveValue(60)
    await userEvent.click(level)
    const details = within(screen.getByRole('dialog', { name: 'Niveau 5' }))
    expect(details.getByText('120 XP')).toBeInTheDocument()
    expect(details.getByText('Capsule Cuivre')).toBeInTheDocument()
    expect(details.getByText('Encore 20 XP avant le niveau 6.')).toBeInTheDocument()
    const gains = within(details.getByRole('list', { name: 'Gagner des XP' }))
    expect(gains.getAllByRole('listitem').map((gain) => gain.textContent)).toEqual([
      'Nouvelle bière+10 XP',
      'Et si personne ne l’avait+20 XP',
      'Nouveau format+5 XP',
      'Code-barres inconnu+5 XP',
      'Photo manquante+5 XP',
      'Info ou correction validée+5 XP',
    ])
    expect(await axe(container)).toHaveNoViolations()
    await userEvent.click(details.getByRole('button', { name: 'Fermer' }))
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })

  it('tells what I won, then what gives XP, then what is left to find', async () => {
    answerWith({})
    openProfile('/app/profile?level=open')
    const details = within(await screen.findByRole('dialog', { name: 'Niveau 5' }))
    expect(details.getAllByRole('heading', { level: 3 }).map((title) => title.textContent)).toEqual(
      ['Tes capsules', 'Gagner des XP', 'Tes premières fois'],
    )
  })

  it('names no cap before the first one', async () => {
    const { progress } = collectionOf()
    answerWith({ progress: { ...progress, tier: null } })
    openProfile('/app/profile?level=open')
    const details = within(await screen.findByRole('dialog', { name: 'Niveau 5' }))
    expect(details.getByText('120 XP')).toBeInTheDocument()
    expect(details.queryByText(/^Capsule/)).not.toBeInTheDocument()
  })

  it('shows the path of the tiers, with the one that comes next', async () => {
    answerWith({})
    const { container } = openProfile()
    await userEvent.click(await screen.findByRole('button', { name: /^Niveau 5/ }))
    const path = within(screen.getByRole('list', { name: 'Tes capsules' }))
    expect(path.getAllByRole('listitem').map((step) => step.textContent)).toEqual([
      'ACuivreNiveau 3',
      'AArgentNiveau 6encore 20\u00a0XP',
      'OrNiveau 10',
      'RubisNiveau 15',
      'ÉmeraudeNiveau 20',
      'BrasseurNiveau 30',
    ])
    expect(screen.getByText('1 sur 6')).toBeInTheDocument()
    expect(path.getAllByRole('img', { name: 'Gagnée' })).toHaveLength(1)
    expect(path.getAllByRole('img', { name: 'À gagner' })).toHaveLength(4)
    expect(await axe(container)).toHaveNoViolations()
  })

  it('keeps the badges that I earned before the current one', async () => {
    const tiers = collectionOf().tiers.map(({ tier, level, remainingExperience }) => ({
      tier,
      level,
      remainingExperience: level > 10 ? remainingExperience : 0,
    }))
    answerWith({ tiers })
    openProfile('/app/profile?level=open')
    const path = within(await screen.findByRole('list', { name: 'Tes capsules' }))
    expect(path.getAllByRole('listitem').map((step) => step.textContent)).toEqual([
      'ACuivreNiveau 3',
      'AArgentNiveau 6',
      'AOrNiveau 10',
      expect.stringContaining('ARubisNiveau 15'),
      'ÉmeraudeNiveau 20',
      'BrasseurNiveau 30',
    ])
    expect(path.getAllByRole('img', { name: 'Gagnée' })).toHaveLength(3)
  })

  it('has nothing left to announce once every tier is reached', async () => {
    const tiers = collectionOf().tiers.map(({ tier, level }) => ({
      tier,
      level,
      remainingExperience: 0,
    }))
    answerWith({ tiers })
    openProfile()
    await userEvent.click(
      await screen.findByRole('button', { name: 'Niveau 5, 120 XP, encore 20\u00a0XP' }),
    )
    const path = within(screen.getByRole('list', { name: 'Tes capsules' }))
    expect(path.getAllByRole('img', { name: 'Gagnée' })).toHaveLength(tiers.length)
    expect(path.queryByRole('img', { name: 'À gagner' })).not.toBeInTheDocument()
  })

  it('opens my level at once from the address that a new level gives', async () => {
    answerWith({})
    const { search } = openProfile('/app/profile?level=open')
    const sheet = within(await screen.findByRole('dialog', { name: 'Niveau 5' }))
    await userEvent.click(sheet.getByRole('button', { name: 'Fermer' }))
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(search()).toBe('')
  })

  it('wears the ring of my tier', async () => {
    answerWith({})
    openProfile()
    const badge = await screen.findByRole('link', { name: 'Modifier mon profil' })
    await screen.findByRole('button', { name: /^Niveau 5/ })
    expect(badge.querySelector(`.${tierStyles['copper']}`)).not.toBeNull()
  })

  it('shows my first times, and what is still to find', async () => {
    answerWith({})
    openProfile()
    await userEvent.click(await screen.findByRole('button', { name: /^Niveau 5/ }))
    const details = within(screen.getByRole('dialog', { name: 'Niveau 5' }))
    const done = (list: string) =>
      within(details.getByRole('list', { name: list }))
        .getAllByRole('listitem')
        .filter((item) => within(item).queryByRole('img', { name: 'Dans ta collection' }))
        .map((item) => item.textContent)

    expect(details.getByRole('heading', { name: 'Tes premières fois' })).toBeInTheDocument()
    expect(details.getByText('2 sur 6')).toBeInTheDocument()
    expect(done('Couleurs')).toEqual(['Blonde', 'Ambrée'])
    expect(details.getByText('2 sur 11')).toBeInTheDocument()
    expect(done('Styles')).toEqual(['Lager', 'Stout'])
    const lineOf = (title: string) =>
      details.getByRole('heading', { level: 4, name: title }).parentElement
    expect(lineOf('Couleurs')).toHaveTextContent('Couleurs+10 XP2 sur 6')
    expect(lineOf('Styles')).toHaveTextContent('Styles+10 XP2 sur 11')
    expect(lineOf('Marques')).toHaveTextContent('Marques+5 XP3')
  })

  it('introduces me with my description', async () => {
    answerWith({}, { description: 'Les ambrées d’abord.' })
    openProfile()
    expect(await screen.findByText('Les ambrées d’abord.')).toBeInTheDocument()
  })

  it.each([
    ['a filled collection', {}],
    ['an empty collection', { beers: [] }],
  ])('ends with the date I joined, with %s', async (_, collection) => {
    answerWith(collection)
    openProfile()
    await screen.findByText('Membre depuis déc. 2026')
    expect(screen.getByRole('main')).toHaveTextContent(/Membre depuis déc\. 2026$/)
  })

  it('leads to my first scan when my collection is empty', async () => {
    answerWith({ beers: [] })
    const { container } = openProfile()
    expect(await screen.findByRole('heading', { name: 'Pas encore de bière' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Scanner une bière' })).toHaveAttribute(
      'href',
      '/app/scan',
    )
    expect(await axe(container)).toHaveNoViolations()
  })

  it('says that my profile is on its way', async () => {
    const { promise } = heldAnswer()
    stubApi({
      'GET /me': () => Response.json(SAMPLE_PROFILE),
      'GET /me/collection': () => promise,
    })
    openProfile()
    expect(await screen.findByText('Ton profil arrive')).toBeInTheDocument()
  })

  it('offers to try again when my collection does not come', async () => {
    stubApi({
      'GET /me': () => Response.json(SAMPLE_PROFILE),
      'GET /me/collection': () => new Response(null, { status: 500 }),
    })
    openProfile()
    expect(await screen.findByRole('button', { name: 'Réessayer' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Réglages' })).toBeInTheDocument()
  })

  it('shows my badge, which opens the changes of my profile', async () => {
    answerWith({})
    openProfile()
    const badge = await screen.findByRole('link', { name: 'Modifier mon profil' })
    expect(badge).toHaveTextContent('A')
    expect(badge).toHaveAttribute('href', '/app/profile/edit')
  })

  it('opens the settings', async () => {
    answerWith({})
    const { address } = openProfile()
    await userEvent.click(await screen.findByRole('button', { name: 'Réglages' }))
    expect(address()).toBe('/app/settings')
  })

  it.each([
    ['my beers', () => Response.json(collectionOf(POSTICHE, PIPEAU))],
    ['nothing collected', () => Response.json(collectionOf())],
    ['a collection that does not arrive', () => new Response(null, { status: 400 })],
  ])('keeps the tools in sight, with %s', async (_, collection) => {
    stubApi({
      'GET /me': () => Response.json(SAMPLE_PROFILE),
      'GET /me/collection': collection,
    })
    openProfile()
    const tools = within(await screen.findByRole('navigation', { name: 'Outils' }))
    expect(
      tools.getAllByRole('link').map((tool) => [tool.textContent, tool.getAttribute('href')]),
    ).toEqual([
      ['Taux d’alcool', '/app/tools/blood-alcohol'],
      ['Prix de l’unité', '/app/tools/unit-price'],
      ['Repères', '/app/tools'],
      ['Un ami va mal', '/app/tools?fact=unwellFriend'],
    ])
  })
})
