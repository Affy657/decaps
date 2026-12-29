import { fireEvent, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { axe } from 'vitest-axe'
import { endAnimation } from '@/shared/test/animations'
import { heldAnswer, refusal, SAMPLE_PROFILE, stubApi } from '@/shared/test/answers'
import { openFriends } from './openFriends'
import pileStyles from '@/features/beers/PileOfCaps.module.css'
import placeStyles from './OtherPlaces.module.css'
import { memberWith, pileWith } from './testFriends'

const PILES = [
  pileWith({ username: 'Inès', badgeColor: 'red', beerCount: 63 }),
  pileWith({ username: 'Adrien', isYou: true, beerCount: 47 }),
  pileWith({ username: 'Théo', badgeColor: 'brown', beerCount: 1 }),
]

function answerWith(piles: readonly unknown[], followers: readonly unknown[] = []) {
  return stubApi({
    'GET /me': () => Response.json(SAMPLE_PROFILE),
    'GET /me/leaderboard': () => Response.json(piles),
    'GET /me/followers': () => Response.json(followers),
  })
}

const rankingOf = (length: number, mine: number) =>
  Array.from({ length }, (_, place) =>
    pileWith({ username: `Pile ${place}`, isYou: place === mine, beerCount: 100 - place }),
  )

const shownPlaces = () =>
  within(screen.getByRole('list', { name: 'Classement' })).getAllByRole('listitem')

const offeredFollowers = () =>
  screen.getAllByRole('button', { name: /uivre / }).map((button) => button.ariaLabel)

const marked = (style: string | undefined) =>
  shownPlaces().flatMap((place, position) =>
    place.classList.contains(style ?? '') ? [position] : [],
  )

const numbersIn = (place: HTMLElement) =>
  within(place)
    .getAllByText(/^\d+$/)
    .map(({ textContent }) => Number(textContent))

const capsIn = (place: HTMLElement) =>
  place.querySelectorAll(`:is(svg, path).${pileStyles['cap']}`).length

const barIn = (place: HTMLElement) => place.querySelector<HTMLElement>(`.${placeStyles['bar']}`)

const findPile = async (name: RegExp) => {
  const link = await screen.findByRole('link', { name })
  const pile = link.querySelector(`.${pileStyles['pile']}`)
  if (pile === null) throw new Error('There is no pile.')
  return pile
}

const topCapIn = (pile: Element) => {
  const cap = [...pile.querySelectorAll(`.${pileStyles['swaying']}`)].at(-1)
  if (cap === undefined) throw new Error('The pile does not sway.')
  return cap
}

const isFalling = (pile: Element) => pile.querySelector(`.${pileStyles['falling']}`) !== null

describe('FriendsPage', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
    localStorage.clear()
  })

  it('puts the first three on the podium, leads to each member, and to my own profile', async () => {
    answerWith(PILES)
    openFriends('/app/friends')
    const podium = await screen.findByRole('list', { name: 'Podium' })
    const piles = within(podium).getAllByRole('link')
    expect(piles.map((pile) => pile.getAttribute('aria-label'))).toEqual([
      'Inès, 63 bières, 1re place',
      'Toi, 47 bières, 2e place',
      'Théo, 1 bière, 3e place',
    ])
    expect(piles.map((pile) => pile.getAttribute('href'))).toEqual([
      '/app/members/In%C3%A8s',
      '/app/profile',
      '/app/members/Th%C3%A9o',
    ])
    expect(isFalling(podium)).toBe(true)
    const places = within(podium).getAllByRole('listitem')
    expect(places.map(capsIn)).toEqual([13, 10, 1])
    expect(places.map(numbersIn)).toEqual([
      [1, 63],
      [2, 47],
      [3, 1],
    ])
    expect(screen.queryByRole('list', { name: 'Classement' })).not.toBeInTheDocument()
  })

  it('leaves the third place to a friend still to find', async () => {
    answerWith(PILES.slice(0, 2))
    const { router } = openFriends('/app/friends')
    const podium = within(await screen.findByRole('list', { name: 'Podium' }))
    await userEvent.click(podium.getByRole('link', { name: 'Trouver un ami' }))
    expect(router.state.location.pathname).toBe('/app/friends/search')
  })

  it('lets a pile sway under the finger, then opens its member once', async () => {
    answerWith(PILES)
    const { router } = openFriends('/app/friends')
    const pile = await findPile(/Inès/)
    await userEvent.click(pile)
    expect(router.state.location.pathname).toBe('/app/friends')
    const cap = topCapIn(await findPile(/Inès/))
    const navigate = vi.spyOn(router, 'navigate')
    endAnimation(cap)
    endAnimation(cap)
    expect(navigate).toHaveBeenCalledOnce()
    expect(router.state.location.pathname).toBe('/app/members/In%C3%A8s')
  })

  it('leaves to the browser a pile opened in another tab', async () => {
    answerWith(PILES)
    const { router } = openFriends('/app/friends')
    const pile = await findPile(/Inès/)
    fireEvent.click(pile, { ctrlKey: true })
    endAnimation(topCapIn(await findPile(/Inès/)))
    expect(router.state.location.pathname).toBe('/app/friends')
  })

  it('opens nothing when the piles have only landed', async () => {
    answerWith(PILES)
    const { router } = openFriends('/app/friends')
    endAnimation(await findPile(/Inès/))
    expect(router.state.location.pathname).toBe('/app/friends')
  })

  it('opens the member at once from the badge or the name', async () => {
    answerWith(PILES)
    const { router } = openFriends('/app/friends')
    await userEvent.click(await screen.findByText('Inès'))
    expect(router.state.location.pathname).toBe('/app/members/In%C3%A8s')
  })

  it('lists the others under the podium, with the same rank for equal piles', async () => {
    answerWith([
      ...PILES,
      pileWith({ username: 'Zoé', beerCount: 1 }),
      pileWith({ username: 'Lo', beerCount: 0, colors: [] }),
    ])
    openFriends('/app/friends')
    const others = within(await screen.findByRole('list', { name: 'Classement' }))
    expect(others.getAllByRole('link').map((row) => row.getAttribute('aria-label'))).toEqual([
      'Zoé, 1 bière, 3e place',
      'Lo, 0 bière, 5e place',
    ])
    expect(shownPlaces().map(numbersIn)).toEqual([
      [3, 1],
      [5, 0],
    ])
  })

  it('draws the colors of each member, as long as their number of beers', async () => {
    answerWith([
      ...PILES.map((pile) => ({ ...pile, beerCount: 90 })),
      pileWith({
        username: 'Zoé',
        beerCount: 40,
        colors: [
          { color: 'black', beerCount: 10 },
          { color: null, beerCount: 5 },
          { color: 'blonde', beerCount: 25 },
        ],
      }),
      pileWith({ username: 'Lucie', beerCount: 10 }),
      pileWith({ username: 'Lo', beerCount: 0, colors: [] }),
    ])
    openFriends('/app/friends')
    await screen.findByRole('list', { name: 'Podium' })
    const [zoe, lucie, lo] = shownPlaces().map(barIn)
    const parts = [...(zoe?.children ?? [])].map((part) => part.getAttribute('style'))
    expect(parts).toEqual([
      '--side-color: var(--beer-blonde); flex-grow: 25;',
      '--side-color: var(--beer-black); flex-grow: 10;',
      '--side-color: var(--beer-uncolored); flex-grow: 5;',
    ])
    expect(zoe).toHaveStyle({ '--bar-length': '1' })
    expect(lucie).toHaveStyle({ '--bar-length': '0.25' })
    expect(lo).toBeNull()
  })

  it('shows my place in a long ranking, then all of it, still there on the way back', async () => {
    answerWith(rankingOf(43, 32))
    const { router } = openFriends('/app/friends/search')
    await router.navigate('/app/friends')
    await screen.findByRole('list', { name: 'Podium' })
    expect(shownPlaces()).toHaveLength(7)
    expect(marked(placeStyles['afterGap'])).toEqual([4])
    expect(marked(placeStyles['mine'])).toEqual([5])
    expect(screen.getByRole('link', { name: 'Toi, 68 bières, 33e place' })).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Voir tout le classement' }))
    expect(shownPlaces()).toHaveLength(40)
    expect(
      screen.queryByRole('button', { name: 'Voir tout le classement' }),
    ).not.toBeInTheDocument()
    await userEvent.click(screen.getByRole('link', { name: 'Pile 20, 80 bières, 21e place' }))
    await router.navigate(-1)
    await screen.findByRole('list', { name: 'Podium' })
    expect(shownPlaces()).toHaveLength(40)
    await router.navigate(-1)
    expect(router.state.location.pathname).toBe('/app/friends/search')
  })

  it.each([
    { mine: 32, next: 'Pile 7, 93 bières, 8e place' },
    { mine: 0, next: 'Pile 10, 90 bières, 11e place' },
  ])('goes on from the first hidden place when I am at place $mine', async ({ mine, next }) => {
    answerWith(rankingOf(43, mine))
    openFriends('/app/friends')
    await userEvent.click(await screen.findByRole('button', { name: 'Voir tout le classement' }))
    expect(screen.getByRole('link', { name: next })).toHaveFocus()
  })

  it('switches to all the piles and back, and remembers it', async () => {
    answerWith(rankingOf(5, 1))
    const { unmount } = openFriends('/app/friends')
    await userEvent.click(await screen.findByRole('button', { name: 'Voir toutes les piles' }))
    expect(shownPlaces().map(capsIn)).toEqual([16, 16, 16, 16, 15])
    expect(screen.queryByRole('list', { name: 'Podium' })).not.toBeInTheDocument()
    unmount()
    openFriends('/app/friends')
    await userEvent.click(await screen.findByRole('button', { name: 'Voir le podium' }))
    expect(screen.getByRole('list', { name: 'Podium' })).toBeInTheDocument()
    expect(shownPlaces()).toHaveLength(2)
  })

  it('has no other view when the podium holds everyone', async () => {
    localStorage.setItem('leaderboard-view', 'piles')
    answerWith(PILES)
    openFriends('/app/friends')
    expect(await screen.findByRole('list', { name: 'Podium' })).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Voir le podium' })).not.toBeInTheDocument()
  })

  it.each([
    { mine: 0, falling: [0, 1, 2, 3, 4, 5, 6] },
    { mine: 10, falling: [7, 8, 9, 10, 11, 12, 13] },
    { mine: 20, falling: [14, 15, 16, 17, 18, 19, 20] },
  ])('drops only the caps in view when my pile is at place $mine', async ({ mine, falling }) => {
    localStorage.setItem('leaderboard-view', 'piles')
    answerWith(rankingOf(21, mine))
    openFriends('/app/friends')
    const leaderboard = await screen.findByRole('list', { name: 'Classement' })
    const places = within(leaderboard).getAllByRole('listitem').map(isFalling)
    expect(places.flatMap((falls, place) => (falls ? [place] : []))).toEqual(falling)
  })

  it('draws only the piles around mine, and the others once they come near', async () => {
    localStorage.setItem('leaderboard-view', 'piles')
    answerWith(rankingOf(100, 50))
    openFriends('/app/friends')
    const leaderboard = await screen.findByRole('list', { name: 'Classement' })
    const drawnPlaces = () =>
      within(leaderboard)
        .getAllByRole('listitem')
        .flatMap((place, index) => (capsIn(place) > 0 ? [index] : []))
    const isDrawn = (place: number) => drawnPlaces().includes(place)
    expect(within(leaderboard).getAllByRole('link')).toHaveLength(100)
    expect([47, 50, 53].every(isDrawn)).toBe(true)
    expect(drawnPlaces().length).toBeLessThan(30)
    Object.defineProperty(leaderboard, 'scrollWidth', { value: 5000 })
    fireEvent.scroll(leaderboard, { target: { scrollLeft: 4650 } })
    expect([50, 93, 99].every(isDrawn)).toBe(true)
    expect(isDrawn(20)).toBe(false)
  })

  it('counts my friends and who follows me', async () => {
    answerWith(PILES, [memberWith(), memberWith({ username: 'Lucie' })])
    openFriends('/app/friends')
    expect(await screen.findByRole('link', { name: '2 amis' })).toHaveAttribute(
      'href',
      '/app/friends/following',
    )
    expect(await screen.findByRole('heading', { name: '2 te suivent' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Tout voir : 2 te suivent' })).toHaveAttribute(
      'href',
      '/app/friends/followers',
    )
  })

  it('offers to follow back two members, and keeps the one that I just followed', async () => {
    const followers = ['Lucie', 'Hugo', 'Zoé'].map((username) =>
      memberWith({ username, followed: false }),
    )
    const lucie = pileWith({ username: 'Lucie', beerCount: 50 })
    let leaderboard: readonly unknown[] = PILES
    stubApi({
      'GET /me': () => Response.json(SAMPLE_PROFILE),
      'GET /me/leaderboard': () => Response.json(leaderboard),
      'GET /me/followers': () => Response.json([memberWith({ username: 'Inès' }), ...followers]),
      'PUT /me/following/Lucie': () => {
        leaderboard = [PILES[0], lucie, ...PILES.slice(1)]
        return new Response(null, { status: 204 })
      },
    })
    openFriends('/app/friends')
    await userEvent.click(await screen.findByRole('button', { name: 'Suivre Lucie' }))
    expect(
      await screen.findByRole('link', { name: 'Lucie, 50 bières, 2e place' }),
    ).toBeInTheDocument()
    expect(offeredFollowers()).toEqual(['Ne plus suivre Lucie', 'Suivre Hugo'])
  })

  it('keeps the member that I just followed, even when they are my first friend', async () => {
    const mine = pileWith({ username: 'Adrien', isYou: true, beerCount: 47 })
    let leaderboard: readonly unknown[] = [mine]
    stubApi({
      'GET /me': () => Response.json(SAMPLE_PROFILE),
      'GET /me/leaderboard': () => Response.json(leaderboard),
      'GET /me/followers': () =>
        Response.json(
          ['Lucie', 'Hugo', 'Zoé'].map((username) => memberWith({ username, followed: false })),
        ),
      'PUT /me/following/Lucie': () => {
        leaderboard = [mine, pileWith({ username: 'Lucie', beerCount: 5 })]
        return new Response(null, { status: 204 })
      },
    })
    openFriends('/app/friends')
    await userEvent.click(await screen.findByRole('button', { name: 'Suivre Lucie' }))
    await screen.findByRole('link', { name: 'Lucie, 5 bières, 2e place' })
    expect(offeredFollowers()).toEqual(['Ne plus suivre Lucie', 'Suivre Hugo'])
    expect(screen.getByRole('button', { name: 'Ne plus suivre Lucie' })).toHaveFocus()
  })

  it('says nothing of my followers when I have none', async () => {
    answerWith(PILES)
    openFriends('/app/friends')
    await screen.findByRole('list', { name: 'Podium' })
    expect(screen.queryByRole('link', { name: /Tout voir/ })).not.toBeInTheDocument()
  })

  it('drops the caps of my pile and its neighbors when I follow nobody, but not while it loads', async () => {
    const piles = heldAnswer()
    stubApi({
      'GET /me': () => Response.json(SAMPLE_PROFILE),
      'GET /me/leaderboard': () => piles.promise,
      'GET /me/followers': () => Response.json([]),
    })
    const { container } = openFriends('/app/friends')
    await screen.findByText('On empile les capsules')
    const fallingPiles = () =>
      [...container.querySelectorAll(`.${pileStyles['pile']}`)].filter(isFalling)
    expect(fallingPiles()).toEqual([])
    piles.release(Response.json([pileWith({ isYou: true, beerCount: 47 })]))
    await screen.findByRole('heading', { name: 'Invite tes amis' })
    expect(fallingPiles()).toHaveLength(3)
  })

  it('invites to find a friend when I follow nobody', async () => {
    answerWith([pileWith({ isYou: true, beerCount: 47 })], [memberWith({ followed: false })])
    openFriends('/app/friends')
    expect(await screen.findByRole('heading', { name: 'Invite tes amis' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Chercher' })).toHaveAttribute(
      'href',
      '/app/friends/search',
    )
    expect(await screen.findByRole('button', { name: 'Suivre Lucas' })).toBeInTheDocument()
  })

  it.each([
    { piles: PILES, button: 'Partager mon profil' },
    { piles: [pileWith({ isYou: true })], button: 'Partager' },
  ])('shares my link from the button « $button »', async ({ piles, button }) => {
    answerWith(piles)
    openFriends('/app/friends')
    await userEvent.click(await screen.findByRole('button', { name: button }))
    const sheet = within(screen.getByRole('dialog', { name: 'Ton lien de profil' }))
    expect(sheet.getByText(new RegExp(`/${SAMPLE_PROFILE.username}$`))).toBeInTheDocument()
    await userEvent.click(sheet.getByRole('button', { name: 'Retour aux amis' }))
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })

  it('says that it is stacking, and lets me search, while the piles arrive', async () => {
    stubApi({
      'GET /me/leaderboard': () => new Promise<Response>(() => undefined),
      'GET /me/followers': () => Response.json([]),
    })
    const { router } = openFriends('/app/friends')
    expect(screen.getByRole('status')).toHaveTextContent('On empile les capsules')
    await userEvent.click(screen.getByRole('button', { name: 'Trouver un ami' }))
    expect(router.state.location.pathname).toBe('/app/friends/search')
  })

  it('offers to try again when the piles do not come', async () => {
    stubApi({
      'GET /me/leaderboard': refusal(400, 'unexpected'),
      'GET /me/followers': refusal(400, 'unexpected'),
    })
    openFriends('/app/friends')
    const retry = await screen.findByRole('button', { name: 'Réessayer' })
    answerWith(PILES)
    await userEvent.click(retry)
    expect(await screen.findByRole('link', { name: /^Inès, 63 bières/ })).toBeInTheDocument()
  })

  it.each([
    { view: 'podium', piles: rankingOf(20, 15) },
    { view: 'piles', piles: rankingOf(20, 15) },
    { view: 'podium', piles: [pileWith({ isYou: true })] },
  ])('is accessible with $piles.length piles in the view « $view »', async ({ view, piles }) => {
    localStorage.setItem('leaderboard-view', view)
    answerWith(piles, [memberWith({ username: 'Lucie', followed: false })])
    const { container } = openFriends('/app/friends')
    await screen.findByRole('button', { name: 'Suivre Lucie' })
    expect(await axe(container)).toHaveNoViolations()
  })
})
