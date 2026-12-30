import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { axe } from 'vitest-axe'
import type { Pile, WorldPlace } from '@/shared/api/client'
import { countsIn } from '@/shared/test/counting'
import { keepShownNumber } from '@/shared/shownNumbers'
import { heldAnswer, refusal, SAMPLE_PROFILE, stubApi } from '@/shared/test/answers'
import { openFriends } from './openFriends'
import { rankPiles } from './ranking'
import styles from './Ranking.module.css'
import rowStyles from './RankingRow.module.css'
import { pileWith } from './testFriends'

const MINE = pileWith({ username: 'Adrien', isYou: true, beerCount: 47 })
const PILES = [
  pileWith({ username: 'Inès', badgeColor: 'red', beerCount: 63 }),
  MINE,
  pileWith({ username: 'Théo', badgeColor: 'brown', beerCount: 1 }),
]

const rankingOf = (length: number, mine: number) =>
  Array.from({ length }, (_, position) =>
    pileWith({
      username: `Pile ${position}`,
      isYou: position === mine,
      beerCount: 1000 - position,
    }),
  )

const worldOf = (mine: number): readonly WorldPlace[] =>
  rankPiles(rankingOf(300, mine - 1)).filter(
    ({ place }) => place <= 100 || Math.abs(place - mine) <= 1,
  )

const answerWith = (piles: readonly Pile[], world: readonly WorldPlace[] = []) =>
  stubApi({
    'GET /me': () => Response.json(SAMPLE_PROFILE),
    'GET /me/leaderboard': () => Response.json(piles),
    'GET /me/leaderboard/world': () => Response.json(world),
  })

const findRanking = (name: string) => screen.findByRole('list', { name })
const rowsOf = (ranking: HTMLElement) => within(ranking).getAllByRole('listitem')
const namesOf = (ranking: HTMLElement) =>
  within(ranking)
    .getAllByRole('link')
    .map((row) => row.getAttribute('aria-label'))
const positionsMarked = (ranking: HTMLElement, style: string | undefined) =>
  rowsOf(ranking).flatMap((row, position) =>
    row.classList.contains(style ?? '') ? [position] : [],
  )
const barIn = (row: HTMLElement) => row.querySelector<HTMLElement>(`.${rowStyles['bar']}`)

describe('LeaderboardPage', () => {
  afterEach(() => {
    localStorage.clear()
    vi.unstubAllGlobals()
  })

  it('ranks my friends, and leads to each member and to my own profile', async () => {
    answerWith(PILES)
    const { container } = openFriends('/app/friends')
    const ranking = await findRanking('Tes amis')
    expect(namesOf(ranking)).toEqual([
      'Inès, 63 bières, 1re place',
      'Toi, 47 bières, 2e place',
      'Théo, 1 bière, 3e place',
    ])
    expect(
      within(ranking)
        .getAllByRole('link')
        .map((row) => row.getAttribute('href')),
    ).toEqual(['/app/members/In%C3%A8s', '/app/profile', '/app/members/Th%C3%A9o'])
    expect(positionsMarked(ranking, styles['mine'])).toEqual([1])
    expect(await axe(container)).toHaveNoViolations()
  })

  it('counts my rank and my beers when I climbed, and those of nobody else', async () => {
    keepShownNumber('friendsRank', 3)
    keepShownNumber('friendsBeers', 46)
    answerWith(PILES)
    const { container } = openFriends('/app/friends')
    const ranking = await findRanking('Tes amis')
    expect(countsIn(ranking)).toEqual(['46'])
    expect(countsIn(container)).toEqual(['3', '46'])
  })

  it('gives the same rank to equal members', async () => {
    answerWith([...PILES, pileWith({ username: 'Zoé', beerCount: 1 })])
    openFriends('/app/friends')
    expect(namesOf(await findRanking('Tes amis')).at(-1)).toBe('Zoé, 1 bière, 3e place')
  })

  it('draws the colors of each member, as long as their number of beers', async () => {
    answerWith([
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
    const [zoe, lucie, lo] = rowsOf(await findRanking('Tes amis')).map(barIn)
    expect([...(zoe?.children ?? [])].map((part) => part.getAttribute('style'))).toEqual([
      '--side-color: var(--beer-blonde); flex-grow: 25;',
      '--side-color: var(--beer-black); flex-grow: 10;',
      '--side-color: var(--beer-uncolored); flex-grow: 5;',
    ])
    expect(zoe).toHaveStyle({ '--bar-length': '1' })
    expect(lucie).toHaveStyle({ '--bar-length': '0.25' })
    expect(lo).toBeNull()
  })

  it('says my rank among my friends at the top, and nothing of the world', async () => {
    answerWith(PILES, worldOf(128))
    openFriends('/app/friends')
    expect(
      await screen.findByRole('heading', { name: 'Classement entre\u00a0amis', level: 1 }),
    ).toBeInTheDocument()
    expect(await screen.findByText(/entre amis$/, { selector: 'span' })).toHaveTextContent(
      '2e entre amis',
    )
    expect(screen.queryByText(/au monde/)).not.toBeInTheDocument()
    expect(screen.getAllByRole('list')).toHaveLength(1)
  })

  it('says my rank in the world at the top of its own page, and nothing of my friends', async () => {
    answerWith(PILES, worldOf(128))
    openFriends('/app/friends/world')
    expect(
      await screen.findByRole('heading', { name: 'Classement mondial', level: 1 }),
    ).toBeInTheDocument()
    expect(await screen.findByText(/au monde/)).toHaveTextContent('128e au monde')
    expect(screen.queryByText(/entre amis/)).not.toBeInTheDocument()
    expect(screen.getAllByRole('list')).toHaveLength(1)
  })

  it.each(['/app/friends', '/app/friends/world'])(
    'goes back to the activity from %s opened directly',
    async (address) => {
      answerWith(PILES, worldOf(4))
      const { router } = openFriends(address)
      await userEvent.click(await screen.findByRole('button', { name: 'Retour' }))
      expect(router.state.location.pathname).toBe('/app/activity')
    },
  )

  it('shows the first of the world, then me between my neighbors', async () => {
    answerWith(PILES, worldOf(128))
    const { container } = openFriends('/app/friends/world')
    const world = await findRanking('Le monde')
    expect(namesOf(world)).toEqual([
      'Pile 0, 1\u202f000 bières, 1re place',
      'Pile 1, 999 bières, 2e place',
      'Pile 2, 998 bières, 3e place',
      'Pile 126, 874 bières, 127e place',
      'Toi, 873 bières, 128e place',
      'Pile 128, 872 bières, 129e place',
    ])
    expect(positionsMarked(world, styles['afterGap'])).toEqual([3])
    expect(positionsMarked(world, styles['mine'])).toEqual([4])
    expect(await axe(container)).toHaveNoViolations()
  })

  it('unfolds the first hundred of the world, and keeps the gap before me', async () => {
    answerWith(PILES, worldOf(128))
    openFriends('/app/friends/world')
    await userEvent.click(await screen.findByRole('button', { name: 'Voir les 100 premiers' }))
    const world = await findRanking('Le monde')
    expect(rowsOf(world)).toHaveLength(103)
    expect(positionsMarked(world, styles['afterGap'])).toEqual([100])
    expect(within(world).getByRole('link', { name: /^Pile 3,/ })).toHaveFocus()
    expect(screen.queryByRole('button', { name: /^Voir les/ })).not.toBeInTheDocument()
  })

  it('finds a ranking still whole on the way back from a member', async () => {
    answerWith(rankingOf(43, 32))
    const { router } = openFriends('/app/friends/search')
    await router.navigate('/app/friends')
    expect(rowsOf(await findRanking('Tes amis'))).toHaveLength(6)
    await userEvent.click(screen.getByRole('button', { name: 'Voir les 43' }))
    await userEvent.click(screen.getByRole('link', { name: /^Pile 20,/ }))
    await router.navigate(-1)
    expect(rowsOf(await findRanking('Tes amis'))).toHaveLength(43)
    await router.navigate(-1)
    expect(router.state.location.pathname).toBe('/app/friends/search')
  })

  it('invites to find a friend when I follow nobody', async () => {
    answerWith([MINE])
    const { container } = openFriends('/app/friends')
    expect(await screen.findByRole('heading', { name: 'Invite tes amis' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Chercher' })).toHaveAttribute(
      'href',
      '/app/friends/search',
    )
    expect(screen.queryByText(/\de entre amis/)).not.toBeInTheDocument()
    expect(await axe(container)).toHaveNoViolations()
  })

  it('keeps silent about my rank when I left the world', async () => {
    answerWith([MINE], worldOf(400))
    openFriends('/app/friends/world')
    const world = await findRanking('Le monde')
    expect(rowsOf(world)).toHaveLength(5)
    expect(screen.queryByText(/au monde/)).not.toBeInTheDocument()
  })

  it('says so when the world is still empty', async () => {
    answerWith(PILES)
    openFriends('/app/friends/world')
    expect(await screen.findByText('Le podium est encore libre.')).toBeInTheDocument()
  })

  it.each([
    ['/app/friends', 'GET /me/leaderboard'],
    ['/app/friends/world', 'GET /me/leaderboard/world'],
  ])('says that the beers are being counted on %s', async (address, request) => {
    stubApi({ [request]: () => heldAnswer().promise })
    openFriends(address)
    expect(await screen.findByRole('status')).toHaveTextContent('On compte les bières')
  })

  it('offers to try again when the world does not come', async () => {
    stubApi({ 'GET /me/leaderboard/world': refusal(400, 'unexpected') })
    openFriends('/app/friends/world')
    expect(await screen.findByRole('button', { name: 'Réessayer' })).toBeInTheDocument()
  })

  it('explains what counts among friends, without the world', async () => {
    answerWith(PILES)
    openFriends('/app/friends')
    await userEvent.click(
      await screen.findByRole('button', { name: 'En savoir plus : Classement entre\u00a0amis' }),
    )
    expect(screen.getByText(/Chaque bière compte une seule fois/)).toBeInTheDocument()
    expect(screen.queryByText(/tous les membres voient ton pseudo/)).not.toBeInTheDocument()
  })

  it('explains on the page of the world that every member sees my username', async () => {
    answerWith(PILES, worldOf(4))
    openFriends('/app/friends/world')
    await userEvent.click(
      await screen.findByRole('button', { name: 'En savoir plus : Classement mondial' }),
    )
    expect(screen.getByText(/Chaque bière compte une seule fois/)).toBeInTheDocument()
    expect(screen.getByText(/tous les membres voient ton pseudo/)).toBeInTheDocument()
  })
})
