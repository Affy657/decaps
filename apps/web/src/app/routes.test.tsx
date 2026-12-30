import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createMemoryRouter, RouterProvider, type RouteObject } from 'react-router'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { Brewery, MemberProfile } from '@/shared/api/client'
import {
  additionWith,
  breweryWith,
  changeWith,
  reportWith,
  claimWith,
  extraAdditionWith,
  feedbackWith,
  memberAdditionsWith,
  reviewsWith,
  secondCheckWith,
  wholeEntryWith,
} from '@/features/admin/testReviews'
import { catalogBeerWith, collectionOf, ownedBeer } from '@/features/collection/testBeers'
import { memberWith } from '@/features/friends/testFriends'
import { keepLanguageChoice, type Language } from '@/shared/i18n/languages'
import { refusal, SAMPLE_PROFILE, stubApi, visitor } from '@/shared/test/answers'
import { forgetNotifyingPhone, stubNotifyingPhone } from '@/shared/test/notifyingPhone'
import { withApp } from '@/shared/test/withApp'
import { withTexts } from '@/shared/test/withTexts'
import { routes } from './routes'

function renderAt(path: string, language: Language = 'fr') {
  keepLanguageChoice(language)
  const router = createMemoryRouter(routes, { initialEntries: [path] })
  render(withApp(<RouterProvider router={router} />, language))
  return () => router.state.location.pathname
}

function screensOf(branch: readonly RouteObject[]): readonly RouteObject[] {
  return branch.flatMap((route) =>
    route.children === undefined ? [route] : screensOf(route.children),
  )
}

const LUCAS: MemberProfile = {
  username: 'Lucas',
  badgeColor: 'red',
  tier: null,
  photo: null,
  description: '',
  memberSince: '2026-12-24T12:00:00Z',
  followed: false,
  favorites: [],
  beerCount: 0,
  colors: [],
  formatCount: 0,
  commonBeerCount: 0,
  extraCount: 0,
  averageRating: null,
  level: 1,
}

const CORRECTABLE = ownedBeer({
  formats: [
    {
      format: 'bottle33',
      volumeCentiliters: 33,
      addedAt: '2026-12-01T20:00:00Z',
      correctableCode: '02000000000015',
    },
  ],
})

const BREWERY: Brewery = {
  id: 'factice',
  name: 'Brasserie de la Factice',
  country: 'be',
  city: null,
  foundedIn: null,
  story: null,
  logo: null,
  beers: [],
}

const MEMBER = {
  'GET /me': () => Response.json(SAMPLE_PROFILE),
  'GET /me/collection': () => Response.json(collectionOf(CORRECTABLE)),
}

describe('routes', () => {
  beforeEach(() => {
    stubApi(MEMBER)
  })

  afterEach(() => {
    vi.unstubAllGlobals()
    localStorage.clear()
  })

  it('gives the address of a notified phone to the server when a member opens the app', async () => {
    stubNotifyingPhone({ permission: 'granted', subscribed: true })
    const requests = stubApi({
      ...MEMBER,
      'PUT /me/device': () => new Response(null, { status: 204 }),
    })
    renderAt('/app/collection')
    await waitFor(() =>
      expect(requests).toContainEqual(expect.objectContaining({ route: 'PUT /me/device' })),
    )
    forgetNotifyingPhone()
  })

  it('warns a member of a strike on whichever screen they open', async () => {
    stubApi({
      'GET /me': () => Response.json(SAMPLE_PROFILE),
      'GET /me/strikes': () =>
        Response.json([
          {
            id: 'strike-1',
            reason: 'offTopicPhoto',
            beerName: 'Canular Cerise',
            expiresAt: '2027-06-28T12:00:00Z',
            additionsBlockedUntil: null,
            suspends: false,
            rank: 1,
            isAcknowledged: false,
          },
        ]),
    })
    renderAt('/app/settings')
    expect(await screen.findByRole('dialog', { name: 'Tu as reçu un blâme' })).toBeInTheDocument()
  })

  it.each(['/app/collection', '/app/settings', '/app/members/Lucas'])(
    'only shows a suspended member why, on %s',
    async (path) => {
      stubApi({
        'GET /me': () => Response.json({ ...SAMPLE_PROFILE, deletionAt: '2027-01-27T12:00:00Z' }),
        'GET /me/strikes': () => Response.json([]),
      })
      renderAt(path)
      expect(
        await screen.findByRole('heading', { name: 'Ton compte est suspendu' }),
      ).toBeInTheDocument()
    },
  )

  it('lets a suspended member write to the admin', async () => {
    stubApi({
      'GET /me': () => Response.json({ ...SAMPLE_PROFILE, deletionAt: '2027-01-27T12:00:00Z' }),
    })
    renderAt('/app/feedback')
    expect(await screen.findByLabelText('Ton message')).toBeInTheDocument()
  })

  it('gives the app back once the admin takes the strike back', async () => {
    let deletionAt: string | null = '2027-01-27T12:00:00Z'
    stubApi({
      'GET /me': () => Response.json({ ...SAMPLE_PROFILE, deletionAt }),
      'GET /me/strikes': () => Response.json([]),
    })
    renderAt('/app/settings')
    await screen.findByRole('heading', { name: 'Ton compte est suspendu' })
    deletionAt = null
    window.dispatchEvent(new Event('visibilitychange'))
    expect(await screen.findByRole('heading', { name: 'Réglages' })).toBeInTheDocument()
  })

  it.each(['/app', '/app/scan', '/app/collection', '/app/profile', '/app/settings'])(
    'sends a visitor from %s to the home',
    async (path) => {
      stubApi({ 'GET /me': visitor })
      const address = renderAt(path)
      await waitFor(() => expect(address()).toBe('/'))
    },
  )

  it('takes a person back to the code they were waiting for', async () => {
    stubApi({ 'GET /me': visitor })
    localStorage.setItem(
      'pending-code',
      JSON.stringify({ email: 'prenom@exemple.fr', sentAt: Date.now(), membersOnly: false }),
    )
    const address = renderAt('/app')
    await waitFor(() => expect(address()).toBe('/app/sign-in/code'))
  })

  it('asks the server again when it did not answer', async () => {
    stubApi({ 'GET /me': refusal(400, 'unexpected') })
    renderAt('/app')
    const retry = await screen.findByRole('button', { name: 'Réessayer' }, { timeout: 10_000 })
    stubApi(MEMBER)
    await userEvent.click(retry)
    expect(await screen.findByRole('heading', { name: '1 bière' })).toBeInTheDocument()
  }, 15_000)

  it('opens the game even when the server knows nothing of the member', async () => {
    stubApi({})
    const address = renderAt('/app/game')
    expect(await screen.findByRole('heading', { name: '1 capsule' })).toBeInTheDocument()
    await waitFor(() => expect(document.title).toBe("Le jeu des capsules | Décaps'"))
    expect(address()).toBe('/app/game')
  })

  it('sends an unknown address to the not found page', async () => {
    renderAt('/nowhere/else')
    expect(
      await screen.findByRole('heading', { name: 'Cette page s’est évaporée' }),
    ).toBeInTheDocument()
    expect(await screen.findByRole('link', { name: 'Retour à ma collection' })).toHaveAttribute(
      'href',
      '/app/collection',
    )
  })

  it('sends a visitor home from an unknown address', async () => {
    stubApi({ 'GET /me': visitor })
    renderAt('/nowhere/else')
    expect(await screen.findByRole('link', { name: 'Retour à l’accueil' })).toHaveAttribute(
      'href',
      '/',
    )
  })

  it('leads from the settings to my profile', async () => {
    renderAt('/app/settings')
    expect(await screen.findByRole('link', { name: /^Modifier mon profil/ })).toHaveAttribute(
      'href',
      '/app/profile/edit',
    )
  })

  it('keeps the same address in English', async () => {
    renderAt('/nowhere/else', 'en')
    expect(
      await screen.findByRole('heading', { name: 'This page has evaporated' }),
    ).toBeInTheDocument()
  })

  it('leads to the collection', async () => {
    renderAt('/app')
    expect(await screen.findByRole('heading', { name: '1 bière' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Collection' })).toHaveAttribute('aria-current', 'page')
    expect(screen.getByRole('link', { name: 'Scanner' })).toHaveAttribute('href', '/app/scan')
  })

  it('opens the profile of a member from the former address of the comparison', async () => {
    stubApi({
      'GET /me': () => Response.json(SAMPLE_PROFILE),
      'GET /members/Lucas': () => Response.json(LUCAS),
      'GET /members/Lucas/collection': () => Response.json([]),
      'GET /me/collection': () => Response.json(collectionOf()),
    })
    const addressOf = renderAt('/app/members/Lucas/comparison')
    expect(await screen.findByRole('heading', { name: 'Lucas', level: 1 })).toBeInTheDocument()
    expect(addressOf()).toBe('/app/members/Lucas')
  })

  it.each([
    ['/app/friends', 'Classement entre\u00a0amis'],
    ['/app/friends/world', 'Classement mondial'],
    ['/app/friends/search', 'Trouver un ami'],
    ['/app/friends/following', 'Tes potes'],
    ['/app/friends/followers', 'Tes potes'],
    ['/app/members/Lucas', 'Lucas'],
    ['/app/members/Lucas/comparison/beers', 'En commun'],
    ['/app/activity', 'Amis'],
    ['/app/series', 'Albums'],
    ['/app/breweries', 'Brasseries'],
    ['/app/map', 'Carte'],
    ['/app/wishes', 'Liste d’envies'],
    ['/app/breweries/factice', 'Brasserie de la Factice'],
  ])('opens %s', async (path, title) => {
    stubApi({
      'GET /me': () => Response.json(SAMPLE_PROFILE),
      'GET /me/leaderboard': () => Response.json([]),
      'GET /me/leaderboard/world': () => Response.json([]),
      'GET /me/following': () => Response.json([]),
      'GET /me/followers': () => Response.json([]),
      'GET /me/feed': () => Response.json([]),
      'GET /me/wishes': () => Response.json([]),
      'GET /members/Lucas': () => Response.json(LUCAS),
      'GET /members/Lucas/collection': () => Response.json([]),
      'GET /me/collection': () => Response.json(collectionOf(CORRECTABLE)),
      'GET /series': () => Response.json([]),
      'GET /breweries': () => Response.json([]),
      'GET /breweries/factice': () => Response.json(BREWERY),
      'GET /beers/pipeau': () => Response.json(catalogBeerWith()),
    })
    renderAt(path)
    expect(await screen.findByRole('heading', { name: title, level: 1 })).toBeInTheDocument()
  })

  it('leads a member from the settings to the feedback form', async () => {
    const address = renderAt('/app/settings')
    await userEvent.click(await screen.findByRole('link', { name: /^Envoyer un retour/ }))
    expect(
      await screen.findByRole('heading', { name: 'Envoyer un retour', level: 1 }),
    ).toBeInTheDocument()
    expect(address()).toBe('/app/feedback')
  })

  it('leads a member from the settings to the signed-in devices and back', async () => {
    stubApi({ ...MEMBER, 'GET /me/sessions': () => Response.json([]) })
    const address = renderAt('/app/settings')
    await userEvent.click(await screen.findByRole('link', { name: 'Connexion et appareils' }))
    expect(
      await screen.findByRole('heading', { name: 'Connexion et appareils', level: 1 }),
    ).toBeInTheDocument()
    expect(address()).toBe('/app/settings/devices')
    await userEvent.click(screen.getByRole('button', { name: 'Retour' }))
    await waitFor(() => expect(address()).toBe('/app/settings'))
  })

  it('leads a member from the settings to who they blocked and back', async () => {
    stubApi({ ...MEMBER, 'GET /me/blocked-members': () => Response.json([]) })
    const address = renderAt('/app/settings')
    await userEvent.click(await screen.findByRole('link', { name: 'Membres bloqués' }))
    expect(
      await screen.findByRole('heading', { name: 'Membres bloqués', level: 1 }),
    ).toBeInTheDocument()
    expect(address()).toBe('/app/settings/blocked')
    await userEvent.click(screen.getByRole('button', { name: 'Retour' }))
    await waitFor(() => expect(address()).toBe('/app/settings'))
  })

  it('leads a member from the settings to their data and back', async () => {
    stubApi({ ...MEMBER, 'GET /me/extras': () => Response.json([]) })
    const address = renderAt('/app/settings')
    await userEvent.click(await screen.findByRole('link', { name: 'Télécharger mes données' }))
    expect(await screen.findByRole('button', { name: 'Télécharger' })).toBeInTheDocument()
    expect(address()).toBe('/app/settings/data')
    await userEvent.click(screen.getByRole('button', { name: 'Retour' }))
    await waitFor(() => expect(address()).toBe('/app/settings'))
  })

  it('shows the version in the settings, and leads to what it brings', async () => {
    const address = renderAt('/app/settings')
    const row = await screen.findByRole('link', { name: /^Nouveautés/ })
    expect(row).toHaveTextContent(`Version ${import.meta.env.VITE_APP_VERSION}`)
    await userEvent.click(row)
    expect(await screen.findByRole('heading', { name: 'Nouveautés', level: 1 })).toBeInTheDocument()
    expect(address()).toBe('/app/news')
  })

  it('leads a member from the profile to each tool and back', async () => {
    const address = renderAt('/app/profile')
    await userEvent.click(await screen.findByRole('link', { name: 'Prix de l’unité' }))
    expect(await screen.findByLabelText('Prix (€)')).toBeInTheDocument()
    expect(address()).toBe('/app/tools/unit-price')
    await userEvent.click(screen.getByRole('button', { name: 'Retour' }))
    await userEvent.click(await screen.findByRole('link', { name: 'Taux d’alcool' }))
    expect(await screen.findByLabelText('Ton poids (kg)')).toBeInTheDocument()
    expect(address()).toBe('/app/tools/blood-alcohol')
    await userEvent.click(screen.getByRole('button', { name: 'Retour' }))
    await userEvent.click(await screen.findByRole('link', { name: 'Repères' }))
    expect(await screen.findByRole('heading', { name: 'Repères', level: 1 })).toBeInTheDocument()
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Retour' }))
    await waitFor(() => expect(address()).toBe('/app/profile'))
  })

  it('gives the number to call for a friend who is unwell in one touch', async () => {
    renderAt('/app/profile')
    await userEvent.click(await screen.findByRole('link', { name: 'Un ami va mal' }))
    const sheet = within(await screen.findByRole('dialog', { name: 'Un ami va mal' }))
    expect(sheet.getByRole('link', { name: 'Appeler le 15' })).toHaveAttribute('href', 'tel:15')
  })

  it('hides the admin pages from the other members', async () => {
    const requests = stubApi(MEMBER)
    renderAt('/app/admin/reviews')
    expect(
      await screen.findByRole('heading', { name: 'Cette page s’est évaporée' }),
    ).toBeInTheDocument()
    expect(requests.map(({ route }) => route)).not.toContain('GET /admin/reviews')
  })

  it('leads the admin from the settings to each admin page', async () => {
    stubApi({
      ...MEMBER,
      'GET /me': () => Response.json({ ...SAMPLE_PROFILE, isAdmin: true }),
      'GET /admin/second-check': () => Response.json(secondCheckWith()),
      'GET /admin/reviews': () => Response.json(reviewsWith({ additions: [additionWith()] })),
      'GET /admin/members/Lucas/additions': () => Response.json(memberAdditionsWith()),
    })
    const address = renderAt('/app/settings')
    await userEvent.click(await screen.findByRole('link', { name: /À faire/ }))
    await userEvent.click(await screen.findByRole('link', { name: /Canular Cerise/ }))
    await userEvent.click(await screen.findByRole('link', { name: 'Voir les ajouts de Lucas' }))
    await screen.findByRole('heading', { name: 'Ses ajouts' })
    await userEvent.click(screen.getByRole('button', { name: 'Retour' }))
    await userEvent.click(await screen.findByRole('link', { name: 'Fusionner avec une autre' }))
    expect(await screen.findByRole('heading', { name: 'Fusionner avec' })).toBeInTheDocument()
    expect(address()).toBe('/app/admin/merge')
  })

  it.each([
    { path: '/app/admin/claims/claim-1', title: 'Vérifier le code' },
    { path: '/app/admin/extras/extra-addition-1', title: 'Vérifier la canette' },
    { path: '/app/admin/changes/change-1', title: 'Changement proposé' },
    { path: '/app/admin/beers', title: 'Bières' },
    { path: '/app/admin/beers/canular-cerise', title: 'Corriger la fiche' },
    { path: '/app/admin/beers/new', title: 'Ajouter une bière' },
    { path: '/app/admin/codes/02000000000909', title: 'Déplacer le code' },
    { path: '/app/admin/breweries', title: 'Brasseries' },
    { path: '/app/admin/breweries/factice', title: 'Corriger la brasserie' },
    { path: '/app/admin/second-check', title: 'Deuxième vérification' },
    { path: '/app/admin/usage', title: 'Ce qui sert' },
    { path: '/app/admin/assistant', title: 'Claude' },
    { path: '/app/admin/assistant/authorization', title: 'Connecter Claude' },
    { path: '/app/admin/reports/report-1', title: 'Profil signalé' },
    { path: '/app/admin/feedback/feedback-1', title: 'Retour d’un membre' },
  ])('shows the admin $path', async ({ path, title }) => {
    stubApi({
      ...MEMBER,
      'GET /me': () => Response.json({ ...SAMPLE_PROFILE, isAdmin: true }),
      'GET /admin/second-check': () => Response.json(secondCheckWith()),
      'GET /admin/reviews': () =>
        Response.json(
          reviewsWith({
            claims: [claimWith()],
            extras: [extraAdditionWith()],
            changeRequests: [changeWith()],
            reports: [reportWith()],
            feedback: [feedbackWith()],
          }),
        ),
      'GET /admin/beers/canular-cerise': () => Response.json(wholeEntryWith()),
      'GET /admin/breweries': () => Response.json([breweryWith()]),
    })
    renderAt(path)
    expect(await screen.findByRole('heading', { name: title, level: 1 })).toBeInTheDocument()
  })

  it.each([
    ['/app/collection', "Collection | Décaps'"],
    ['/app/scan', "Scanner | Décaps'"],
    ['/app/settings', "Réglages | Décaps'"],
    ['/app/collection/postiche/formats/bottle33', "Quel format\u00a0? | Décaps'"],
    ['/nowhere/else', "Cette page s’est évaporée | Décaps'"],
  ])('names the window at %s', async (path, title) => {
    renderAt(path)
    await waitFor(() => expect(document.title).toBe(title))
  })

  it('gives the home the name of the app alone', async () => {
    stubApi({ 'GET /me': visitor })
    renderAt('/')
    await screen.findByRole('heading', { level: 1 })
    expect(document.title).toBe("Décaps'")
  })

  it('names every screen', () => {
    const unnamed = screensOf(routes).filter(({ handle }) => handle === undefined)
    expect(unnamed.map(({ path }) => path)).toEqual(['/design', '/', '/app'])
  })

  it('moves the focus to the title of a new screen', async () => {
    renderAt('/app/profile')
    await userEvent.click(await screen.findByRole('button', { name: 'Réglages' }))
    const title = await screen.findByRole('heading', { name: 'Réglages' })
    await waitFor(() => expect(title).toHaveFocus())
  })

  it('leads from my profile to who I follow and who follows me', async () => {
    stubApi({
      ...MEMBER,
      'GET /me/following': () => Response.json([memberWith()]),
      'GET /me/followers': () => Response.json([memberWith(), memberWith({ username: 'Manon' })]),
    })
    const address = renderAt('/app/profile')
    expect(await screen.findByRole('link', { name: '1 abonnement' })).toHaveAttribute(
      'href',
      '/app/friends/following',
    )
    await userEvent.click(await screen.findByRole('link', { name: '2 abonnés' }))
    expect(await screen.findByRole('link', { name: /^Manon/ })).toBeInTheDocument()
    expect(address()).toBe('/app/friends/followers')
  })

  it('leaves the focus on the bar that stays from one screen to the next', async () => {
    renderAt('/app/collection')
    await screen.findByRole('heading', { name: '1 bière' })
    await userEvent.click(screen.getByRole('link', { name: 'Profil' }))
    await screen.findByRole('heading', { name: SAMPLE_PROFILE.username })
    expect(screen.getByRole('link', { name: 'Profil' })).toHaveFocus()
  })

  it('replaces a crashed page with a way to reload', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => undefined)
    const crashing: RouteObject[] = [
      {
        ErrorBoundary: routes[0]?.ErrorBoundary ?? null,
        children: [
          {
            path: '/',
            Component: () => {
              throw new Error('Crash')
            },
          },
        ],
      },
    ]
    render(withTexts(<RouterProvider router={createMemoryRouter(crashing)} />))
    expect(await screen.findByRole('alert')).toHaveTextContent('Recharge la page pour continuer')
    expect(screen.getByRole('button', { name: 'Recharger' })).toBeInTheDocument()
  })

  it('shows the component gallery in development', async () => {
    renderAt('/design')
    expect(await screen.findByRole('heading', { name: 'Clair' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Sombre' })).toBeInTheDocument()
  })
})
