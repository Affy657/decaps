import { act, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { axe } from 'vitest-axe'
import pileStyles from '@/features/beers/PileOfCaps.module.css'
import { collectionOf, ownedBeer } from '@/features/collection/testBeers'
import type { CollectionAnswer, MemberBeer } from '@/shared/api/client'
import { heldAnswer, refusal, SAMPLE_PROFILE, stubApi } from '@/shared/test/answers'
import { openFriends } from './openFriends'
import { memberBeerWith, pileWith, profileWith } from './testFriends'

const MINE = collectionOf(ownedBeer({ id: 'a', rating: 4.5 }), ownedBeer({ id: 'b' }))

const openMenu = async () =>
  userEvent.click(await screen.findByRole('button', { name: 'Plus d’actions' }))

const chooseInMenu = async (action: string) => {
  await openMenu()
  await userEvent.click(screen.getByRole('button', { name: action }))
}

const FOLLOWED = { name: 'Dans tes amis, ne plus suivre Lucas' }

const answerWith = (profile: unknown, isAdmin = false, beers: readonly MemberBeer[] = []) =>
  stubApi({
    'GET /me': () => Response.json({ ...SAMPLE_PROFILE, isAdmin }),
    'GET /me/collection': () => Response.json(MINE),
    'GET /members/Lucas': () => Response.json(profile),
    'GET /members/Lucas/collection': () => Response.json(beers),
    'GET /members/Lucas/extras': () => Response.json([]),
    'PUT /me/following/Lucas': () => new Response(null, { status: 204 }),
  })

type InCommon = readonly [name: string, mine: number | null, theirs: number | null]

const answerWithCommonBeers = (...beers: readonly InCommon[]) => {
  const mine: CollectionAnswer = collectionOf(
    ...beers.map(([name, rating]) => ownedBeer({ id: name, name, rating })),
  )
  const theirs: readonly MemberBeer[] = beers.map(([name, , rating]) =>
    memberBeerWith({ id: name, name, rating }),
  )
  stubApi({
    'GET /me': () => Response.json(SAMPLE_PROFILE),
    'GET /me/collection': () => Response.json(mine),
    'GET /members/Lucas': () => Response.json(profileWith({ commonBeerCount: beers.length })),
    'GET /members/Lucas/collection': () => Response.json(theirs),
  })
}

const findInCommon = async () => within(await screen.findByRole('region', { name: 'En commun' }))

const beersIn = (inCommon: Awaited<ReturnType<typeof findInCommon>>) =>
  inCommon
    .getAllByRole('link')
    .map(({ ariaLabel }) => ariaLabel)
    .filter((name) => name?.includes(', toi '))

describe('MemberPage', () => {
  afterEach(() => vi.unstubAllGlobals())

  it('piles up the beers of a member, the most frequent color first', async () => {
    answerWith(profileWith())
    const { container } = openFriends('/app/members/Lucas')
    expect(await screen.findByRole('heading', { name: 'Lucas', level: 1 })).toBeInTheDocument()
    expect(await screen.findByRole('heading', { name: '3 bières' })).toBeInTheDocument()
    const colors = within(screen.getByRole('list', { name: '3 bières' })).getAllByRole('listitem')
    expect(colors.map((color) => color.textContent)).toEqual([
      '2 Blonde',
      '1 Noire',
      '0 Blanche',
      '0 Ambrée',
      '0 Rouge',
      '0 Brune',
    ])
    expect(await axe(container)).toHaveNoViolations()
  })

  it('shows without its name a favorite that nobody checked yet', async () => {
    const favorite = {
      beerId: 'new',
      beerName: null,
      beerColor: null,
      format: 'bottle33',
      catalogPhoto: null,
    } as const
    answerWith(profileWith({ favorites: [favorite] }))
    openFriends('/app/members/Lucas')
    expect(
      await screen.findByRole('link', { name: 'Bière en vérification, bouteille 33 cl' }),
    ).toHaveAttribute('href', '/app/collection/new')
  })

  it('leads from a color to the beers of the member that have it', async () => {
    answerWith(
      profileWith({
        colors: [
          { color: 'blonde', beerCount: 2 },
          { color: null, beerCount: 1 },
        ],
      }),
    )
    openFriends('/app/members/Lucas')
    const colors = within(await screen.findByRole('list', { name: '3 bières' }))
    expect(colors.getAllByRole('link').map((color) => color.getAttribute('href'))).toEqual([
      '/app/members/Lucas/collection?filters=blonde',
    ])
  })

  it('counts the beers whose color is not known yet', async () => {
    answerWith(profileWith({ colors: [{ color: null, beerCount: 3 }] }))
    openFriends('/app/members/Lucas')
    const colors = within(await screen.findByRole('list', { name: '3 bières' }))
    expect(colors.getAllByRole('listitem').at(-1)).toHaveTextContent('3 Autre')
  })

  it('puts the collections of the member on one row, and neither level nor average', async () => {
    answerWith(profileWith())
    openFriends('/app/members/Lucas')
    expect(await screen.findByRole('link', { name: '3 bières' })).toHaveAttribute(
      'href',
      '/app/members/Lucas/collection',
    )
    expect(screen.getByRole('link', { name: '3 hors-\u2060série' })).toHaveAttribute(
      'href',
      '/app/members/Lucas/extras',
    )
    const figures = screen.getAllByRole('listitem').slice(0, 4)
    expect(figures.map(({ textContent }) => textContent)).toEqual([
      '3 bières',
      '4 formats',
      'Their series',
      '3 hors-\u2060série',
    ])
    expect(screen.queryByText(/niveau|moyenne/)).not.toBeInTheDocument()
  })

  it('opens the formats of the member, which lead to their beers', async () => {
    answerWith(profileWith(), false, [memberBeerWith()])
    openFriends('/app/members/Lucas')
    await userEvent.click(await screen.findByRole('button', { name: '4 formats' }))
    const sheet = within(screen.getByRole('dialog', { name: '4 formats' }))
    expect(sheet.getByRole('link', { name: /^33 cl/ })).toHaveAttribute(
      'href',
      '/app/members/Lucas/collection?filters=bottle33',
    )
  })

  it('shows the figures of a member who only has cans', async () => {
    answerWith(profileWith({ beerCount: 0, colors: [], formatCount: 0, commonBeerCount: 0 }))
    openFriends('/app/members/Lucas')
    expect(await screen.findByRole('link', { name: '3 hors-\u2060série' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: '0 bière' })).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: '0 format' })).not.toBeInTheDocument()
  })

  it('stays short for a member without a beer', async () => {
    answerWith(
      profileWith({
        beerCount: 0,
        colors: [],
        formatCount: 0,
        commonBeerCount: 0,
        extraCount: 0,
      }),
    )
    const { container } = openFriends('/app/members/Lucas')
    expect(await screen.findByRole('heading', { name: 'Pas encore de bière' })).toBeInTheDocument()
    expect(screen.queryByRole('link', { name: /hors/ })).not.toBeInTheDocument()
    expect(screen.queryByRole('link', { name: /bières? en commun/ })).not.toBeInTheDocument()
    expect(screen.queryByRole('heading', { name: '0 bière' })).not.toBeInTheDocument()
    expect(screen.queryByRole('link', { name: /Tout voir/ })).not.toBeInTheDocument()
    expect(await axe(container)).toHaveNoViolations()
  })

  it('shows the piles already built, without a cap falling', async () => {
    answerWith(profileWith())
    openFriends('/app/members/Lucas')
    const piles = await screen.findByRole('list', { name: '3 bières' })
    expect(piles.querySelectorAll(`.${pileStyles['pile']}[aria-hidden="true"]`)).toHaveLength(6)
  })

  it('leads to the collection of the member', async () => {
    answerWith(profileWith())
    openFriends('/app/members/Lucas')
    expect(await screen.findByRole('link', { name: 'Tout voir : 3 bières' })).toHaveAttribute(
      'href',
      '/app/members/Lucas/collection',
    )
  })

  it('shows how much our ratings agree, and the beer that divides us the most', async () => {
    answerWithCommonBeers(['Pipeau', 4, 4], ['Postiche', 5, 1.5], ['Sornette', 3, 3.5])
    const { container, router } = openFriends('/app/members/Lucas')
    const inCommon = await findInCommon()
    expect(await screen.findByText('66 % d’accord')).toBeInTheDocument()
    expect(screen.getByRole('progressbar', { name: 'Vos goûts en commun' })).toHaveValue(66)
    expect(
      inCommon.getByRole('heading', { name: 'La bière qui vous sépare le plus' }),
    ).toBeInTheDocument()
    expect(await axe(container)).toHaveNoViolations()
    await userEvent.click(
      inCommon.getByRole('link', { name: 'Postiche, toi 5 sur 5, Lucas 1,5 sur 5' }),
    )
    expect(router.state.location.pathname).toBe('/app/collection/Postiche')
  })

  it('names no divisive beer when all our ratings are the same', async () => {
    answerWithCommonBeers(['Pipeau', 4, 4], ['Postiche', 5, 5], ['Sornette', 3, 3])
    openFriends('/app/members/Lucas')
    const inCommon = await findInCommon()
    expect(await screen.findByText('100 % d’accord')).toBeInTheDocument()
    expect(inCommon.queryByRole('heading', { name: /sépare/ })).not.toBeInTheDocument()
    expect(beersIn(inCommon)).toHaveLength(3)
  })

  it('gives no percentage under three beers rated by both, and says why on request', async () => {
    answerWithCommonBeers(['Pipeau', 4, 1], ['Postiche', 5, null])
    openFriends('/app/members/Lucas')
    const inCommon = await findInCommon()
    expect(await screen.findByText('Pas encore assez de notes en commun')).toBeInTheDocument()
    expect(screen.queryByRole('progressbar')).not.toBeInTheDocument()
    expect(beersIn(inCommon)).toHaveLength(2)
    await userEvent.click(
      screen.getByRole('button', { name: 'En savoir plus : Vos goûts en commun' }),
    )
    expect(screen.getByText(/il en faut au moins 3/)).toBeInTheDocument()
  })

  it('shows four of our beers in common, each once, and leads to all of them', async () => {
    answerWithCommonBeers(
      ['Pipeau', 4, 4],
      ['Postiche', 5, 1.5],
      ['Sornette', 3, 3.5],
      ['Bobard', 2, 2],
      ['Calembour', 2, 2],
    )
    openFriends('/app/members/Lucas')
    const inCommon = await findInCommon()
    await screen.findByRole('progressbar')
    const beers = beersIn(inCommon)
    expect(beers).toHaveLength(4)
    expect(new Set(beers).size).toBe(4)
    expect(inCommon.getByRole('link', { name: 'Tout voir : 5 bières en commun' })).toHaveAttribute(
      'href',
      '/app/members/Lucas/comparison/beers',
    )
  })

  it('leads nowhere else when all our beers in common are already there', async () => {
    answerWithCommonBeers(
      ['Pipeau', 4, 4],
      ['Postiche', 5, 1.5],
      ['Sornette', 3, 3.5],
      ['Bobard', 2, 2],
    )
    openFriends('/app/members/Lucas')
    const inCommon = await findInCommon()
    await screen.findByRole('progressbar')
    expect(beersIn(inCommon)).toHaveLength(4)
    expect(inCommon.queryByRole('link', { name: /Tout voir/ })).not.toBeInTheDocument()
  })

  it('says nothing of our tastes without a beer in common', async () => {
    answerWith(profileWith({ commonBeerCount: 0 }))
    openFriends('/app/members/Lucas')
    expect(await screen.findByRole('link', { name: '3 bières' })).toBeInTheDocument()
    expect(screen.queryByRole('region', { name: 'En commun' })).not.toBeInTheDocument()
    expect(screen.queryByText('Pas encore assez de notes en commun')).not.toBeInTheDocument()
    expect(screen.queryByRole('link', { name: /en commun/ })).not.toBeInTheDocument()
  })

  it('reads the collection of the member again when it did not arrive', async () => {
    const answers = [refusal(400, 'unexpected')()]
    stubApi({
      'GET /me': () => Response.json(SAMPLE_PROFILE),
      'GET /me/collection': () => Response.json(MINE),
      'GET /members/Lucas': () => Response.json(profileWith()),
      'GET /members/Lucas/collection': () =>
        answers.shift() ?? Response.json([memberBeerWith({ id: 'a' })]),
    })
    openFriends('/app/members/Lucas')
    const inCommon = await findInCommon()
    const retry = await inCommon.findByRole('button', { name: 'Réessayer' })
    expect(screen.queryByText(/accord|notes en commun/)).not.toBeInTheDocument()
    await userEvent.click(retry)
    expect(await screen.findByText('Pas encore assez de notes en commun')).toBeInTheDocument()
  })

  it.each([
    ['a member', false],
    ['the admin', true],
  ])('ends with the date they joined, for %s', async (_, isAdmin) => {
    answerWith(profileWith(), isAdmin)
    openFriends('/app/members/Lucas')
    await screen.findByText('Membre depuis oct. 2026')
    expect(screen.getByRole('main')).toHaveTextContent(/Membre depuis oct\. 2026$/)
  })

  it('introduces a member with their words and their favorites', async () => {
    const catalogPhoto = { small: '/api/photos/pipeau/small', large: '/api/photos/pipeau/large' }
    const favorite = {
      beerId: 'pipeau',
      beerName: 'Pipeau',
      beerColor: null,
      format: 'can50' as const,
      catalogPhoto,
    }
    answerWith(profileWith({ description: 'Si c’est belge, je prends.', favorites: [favorite] }))
    openFriends('/app/members/Lucas')
    expect(await screen.findByText('Si c’est belge, je prends.')).toBeInTheDocument()
    const favorites = within(screen.getByRole('list', { name: 'Ses favoris' }))
    const pipeau = favorites.getByRole('link', { name: 'Pipeau, canette 50 cl' })
    expect(pipeau).toHaveTextContent('50 cl')
    expect(pipeau).toHaveAttribute('href', '/app/collection/pipeau')
    expect(pipeau.querySelector('image')).toHaveAttribute('href', catalogPhoto.small)
  })

  it('reports a member, without a word to them', async () => {
    const requests = stubApi({
      'GET /members/Lucas': () => Response.json(profileWith({ description: 'Bonjour' })),
      'POST /members/Lucas/reports': () => new Response(null, { status: 204 }),
    })
    const { container } = openFriends('/app/members/Lucas')
    await chooseInMenu('Signaler Lucas')
    const sheet = within(screen.getByRole('dialog', { name: /signaler/ }))
    const choices = sheet.getAllByRole('radio').map((radio) => radio.closest('label')?.textContent)
    expect(choices).toEqual(['Son pseudo', 'Sa description'])
    await userEvent.click(
      sheet.getByRole('button', { name: 'En savoir plus : Que veux-\u2060tu signaler ?' }),
    )
    expect(
      sheet.getByText(
        'Lucas ne saura pas que ça vient de toi. Si tu signales quelqu’un juste pour l’embêter, tu peux recevoir un blâme.',
      ),
    ).toBeInTheDocument()
    expect(sheet.getByRole('radio', { name: 'Son pseudo' })).toBeChecked()
    await userEvent.click(sheet.getByRole('radio', { name: 'Sa description' }))
    expect(await axe(container)).toHaveNoViolations()
    await userEvent.click(sheet.getByRole('button', { name: 'Envoyer le signalement' }))
    expect(await screen.findByRole('dialog', { name: 'Signalement envoyé' })).toBeInTheDocument()
    expect(requests.at(-1)).toEqual({
      route: 'POST /members/Lucas/reports',
      body: { subject: 'description' },
    })
  })

  it('offers to report a photo, and says when the report is not sent', async () => {
    stubApi({
      'GET /members/Lucas': () => Response.json(profileWith({ photo: '/photos/lucas.jpg' })),
      'POST /members/Lucas/reports': refusal(404, 'unknownMember'),
    })
    openFriends('/app/members/Lucas')
    await chooseInMenu('Signaler Lucas')
    expect(screen.getByRole('radio', { name: 'Sa photo de profil' })).toBeChecked()
    await userEvent.click(screen.getByRole('button', { name: 'Envoyer le signalement' }))
    expect(
      await screen.findByText('Ce membre n’existe pas, ou il a supprimé son compte.'),
    ).toBeInTheDocument()
  })

  it('blocks a member after a question, then leaves for my friends without them', async () => {
    const friends = [pileWith(), pileWith({ username: 'Adrien', isYou: true, beerCount: 1 })]
    const requests = stubApi({
      'GET /me': () => Response.json(SAMPLE_PROFILE),
      'GET /me/leaderboard': () => Response.json(friends),
      'GET /me/followers': () => Response.json([]),
      'GET /members/Lucas': () => Response.json(profileWith()),
      'PUT /me/blocked-members/Lucas': () => {
        friends.shift()
        return new Response(null, { status: 204 })
      },
    })
    const { container, router } = openFriends('/app/friends')
    await userEvent.click(await screen.findByRole('link', { name: /^Lucas/ }))
    await chooseInMenu('Bloquer Lucas')
    const sheet = within(screen.getByRole('dialog', { name: 'Bloquer Lucas ?' }))
    expect(sheet.getByText(/ne vous verrez plus/)).toBeInTheDocument()
    expect(await axe(container)).toHaveNoViolations()
    expect(requests.map(({ route }) => route)).not.toContain('PUT /me/blocked-members/Lucas')
    await userEvent.click(sheet.getByRole('button', { name: 'Bloquer' }))
    await waitFor(() => expect(router.state.location.pathname).toBe('/app/friends'))
    expect(
      await screen.findByRole('heading', { name: 'Classement entre\u00a0amis', level: 1 }),
    ).toBeInTheDocument()
    expect(screen.queryByRole('link', { name: /^Lucas/ })).not.toBeInTheDocument()
  })

  it('keeps nothing of a blocked member on the phone', async () => {
    const answers = [Response.json(profileWith()), refusal(404, 'unknownMember')()]
    stubApi({
      'GET /members/Lucas': () => answers.shift() ?? heldAnswer().promise,
      'PUT /me/blocked-members/Lucas': () => new Response(null, { status: 204 }),
    })
    const { client, router } = openFriends('/app/members/Lucas')
    client.setQueryData(['beers', 'sornette'], {})
    await chooseInMenu('Bloquer Lucas')
    await userEvent.click(screen.getByRole('button', { name: 'Bloquer' }))
    await waitFor(() => expect(router.state.location.pathname).toBe('/app/friends'))
    expect(client.getQueryData(['beers', 'sornette'])).toBeUndefined()
    await waitFor(() => expect(answers).toHaveLength(0))
    await act(() => router.navigate('/app/members/Lucas'))
    expect(
      await screen.findByRole('heading', { name: 'Ce membre n’existe pas' }),
    ).toBeInTheDocument()
  })

  it('offers the same choices when the menu opens again after a report', async () => {
    stubApi({
      'GET /members/Lucas': () => Response.json(profileWith()),
      'POST /members/Lucas/reports': () => new Response(null, { status: 204 }),
    })
    openFriends('/app/members/Lucas')
    await chooseInMenu('Signaler Lucas')
    await userEvent.click(screen.getByRole('button', { name: 'Envoyer le signalement' }))
    await screen.findByRole('dialog', { name: 'Signalement envoyé' })
    await userEvent.click(screen.getByRole('button', { name: 'Fermer' }))
    await openMenu()
    const menu = within(screen.getByRole('dialog', { name: 'Lucas' }))
    expect(menu.getByRole('button', { name: 'Signaler Lucas' })).toBeInTheDocument()
    expect(menu.getByRole('button', { name: 'Bloquer Lucas' })).toBeInTheDocument()
  })

  it('blocks nobody when I change my mind', async () => {
    const requests = answerWith(profileWith())
    openFriends('/app/members/Lucas')
    await chooseInMenu('Bloquer Lucas')
    await userEvent.click(screen.getByRole('button', { name: 'Ne pas bloquer' }))
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
    expect(requests.map(({ route }) => route)).not.toContain('PUT /me/blocked-members/Lucas')
  })

  it('says when the member is not blocked, and starts again without the error', async () => {
    stubApi({
      'GET /members/Lucas': () => Response.json(profileWith()),
      'PUT /me/blocked-members/Lucas': refusal(400, 'unexpected'),
    })
    const { router } = openFriends('/app/members/Lucas')
    await chooseInMenu('Bloquer Lucas')
    await userEvent.click(screen.getByRole('button', { name: 'Bloquer' }))
    expect(await screen.findByText(/Ça n’a pas marché/)).toBeInTheDocument()
    expect(router.state.location.pathname).toBe('/app/members/Lucas')
    await userEvent.click(screen.getByRole('button', { name: 'Ne pas bloquer' }))
    await chooseInMenu('Bloquer Lucas')
    expect(screen.queryByText(/Ça n’a pas marché/)).not.toBeInTheDocument()
  })

  it('follows the member', async () => {
    answerWith(profileWith())
    openFriends('/app/members/Lucas')
    await userEvent.click(await screen.findByRole('button', { name: 'Suivre Lucas' }))
    expect(await screen.findByRole('button', FOLLOWED)).toHaveTextContent('Dans tes amis')
  })

  it('keeps the choice when an older answer arrives after it', async () => {
    const older = heldAnswer()
    const answers = [Promise.resolve(Response.json(profileWith())), older.promise]
    const server = { followed: false }
    stubApi({
      'GET /me': () => Response.json(SAMPLE_PROFILE),
      'GET /members/Lucas': () => answers.shift() ?? Response.json(profileWith(server)),
      'PUT /me/following/Lucas': () => {
        server.followed = true
        return new Response(null, { status: 204 })
      },
    })
    const { client } = openFriends('/app/members/Lucas')
    const follow = await screen.findByRole('button', { name: 'Suivre Lucas' })
    act(() => void client.refetchQueries({ queryKey: ['friends'] }))
    await userEvent.click(follow)
    expect(await screen.findByRole('button', FOLLOWED)).toBeInTheDocument()
    await act(async () => {
      older.release(Response.json(profileWith()))
      await older.promise
    })
    expect(screen.getByRole('button', FOLLOWED)).toBeInTheDocument()
  })

  it('sends the member to their own profile', async () => {
    stubApi({
      'GET /me': () => Response.json(SAMPLE_PROFILE),
      'GET /members/adrien': () => Response.json(profileWith()),
    })
    const { router } = openFriends('/app/members/adrien')
    await waitFor(() => expect(router.state.location.pathname).toBe('/app/profile'))
  })

  it('sends the member to their own profile from an address without its accent', async () => {
    stubApi({
      'GET /me': () => Response.json({ ...SAMPLE_PROFILE, username: 'Inès' }),
      'GET /members/ines': () => Response.json(profileWith({ username: 'Inès' })),
    })
    const { router } = openFriends('/app/members/ines')
    await waitFor(() => expect(router.state.location.pathname).toBe('/app/profile'))
  })

  it('elides the name of a member that starts with a vowel', async () => {
    answerWith(profileWith({ username: 'Inès' }), true)
    openFriends('/app/members/Lucas')
    expect(await screen.findByRole('link', { name: 'Voir les ajouts d’Inès' })).toBeInTheDocument()
  })

  it('leads the admin alone to what the member added', async () => {
    answerWith(profileWith(), true)
    openFriends('/app/members/Lucas')
    expect(await screen.findByRole('link', { name: 'Voir les ajouts de Lucas' })).toHaveAttribute(
      'href',
      '/app/admin/members/Lucas',
    )
  })

  it('hides the additions from the other members', async () => {
    const requests = answerWith(profileWith())
    openFriends('/app/members/Lucas')
    await screen.findByRole('heading', { name: 'Lucas', level: 1 })
    await vi.waitFor(() => expect(requests).toHaveLength(5))
    expect(screen.queryByRole('link', { name: /Voir les ajouts/ })).not.toBeInTheDocument()
  })

  it('leads back to my friends when the member does not exist', async () => {
    stubApi({ 'GET /members/Lucas': refusal(404, 'unknownMember') })
    openFriends('/app/members/Lucas')
    expect(
      await screen.findByRole('heading', { name: 'Ce membre n’existe pas' }),
    ).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Voir mes amis' })).toHaveAttribute(
      'href',
      '/app/friends',
    )
  })
})
