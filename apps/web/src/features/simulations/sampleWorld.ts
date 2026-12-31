import { myPlaceIn, myRankAmong, rankPiles } from '@/features/friends/ranking'
import type { Pile, WorldPlace, WorldRanks } from '@/shared/api/client'
import { isStatistic, type Statistic } from '@/shared/domain/statistic'
import { answeringAsked } from '@/shared/simulation/simulation'
import type { SimulatedAnswers } from '@/shared/simulation/simulatedAnswers'
import { LONG_USERNAME } from './sampleBeers'
import { pileOf } from './sampleFriends'

const MEMBERS = 140
const FIRST_OF_THE_WORLD = 100
const MOST_BEERS = 412

const memberAt = (place: number): Pile => {
  const beerCount = Math.max(1, MOST_BEERS - place * 3)
  return {
    ...pileOf(
      place % 9 === 0 ? `${LONG_USERNAME.slice(0, 16)}${place}` : `Membre${place}`,
      place,
      beerCount,
    ),
    colors: [
      { color: 'blonde', beerCount: Math.ceil(beerCount / 2) },
      { color: 'amber', beerCount: Math.floor(beerCount / 2) },
    ],
  }
}

export const STRANGERS: readonly Pile[] = Array.from({ length: MEMBERS }, (_, position) =>
  memberAt(position + 1),
)

export const worldWithMe = (username: string, mine: number): readonly Pile[] =>
  STRANGERS.with(mine - 1, { ...memberAt(mine), username, isYou: true })

export function placesBy(members: readonly Pile[], statistic: Statistic): WorldPlace[] {
  const places = rankPiles(
    members.filter(({ scores }) => scores[statistic] > 0),
    statistic,
  )
  const mine = myPlaceIn(places)?.place ?? 0
  return places.filter(({ place }) => place <= FIRST_OF_THE_WORLD || Math.abs(place - mine) <= 1)
}

const myRanksIn = (members: readonly Pile[]): WorldRanks => ({
  beers: myRankAmong(members, 'beers'),
  formats: myRankAmong(members, 'formats'),
  level: myRankAmong(members, 'level'),
  series: myRankAmong(members, 'series'),
  breweries: myRankAmong(members, 'breweries'),
  countries: myRankAmong(members, 'countries'),
  styles: myRankAmong(members, 'styles'),
  discoveries: myRankAmong(members, 'discoveries'),
})

export const worldOf = (members: readonly Pile[]) =>
  ({
    'GET /me/leaderboard/world': answeringAsked((asked) => {
      const statistic = asked.get('by')
      return placesBy(members, isStatistic(statistic) ? statistic : 'beers')
    }),
    'GET /me/leaderboard/world/ranks': answeringAsked(() => myRanksIn(members)),
  }) satisfies SimulatedAnswers
