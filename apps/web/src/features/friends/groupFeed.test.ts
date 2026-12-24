import { describe, expect, it } from 'vitest'
import { groupFeed } from './groupFeed'
import { friendBeerWith } from './testFriends'

const namesOf = (groups: ReturnType<typeof groupFeed>) =>
  groups.map(({ username, beers }) => [username, beers.map(({ beerName }) => beerName)])

describe('groupFeed', () => {
  it('gathers the beers of a member on the same day, even when friends alternate', () => {
    const feed = [
      friendBeerWith({ username: 'Inès', beerName: 'A', addedAt: '2026-12-24T20:00:00' }),
      friendBeerWith({ username: 'Lucas', beerName: 'B', addedAt: '2026-12-24T19:00:00' }),
      friendBeerWith({ username: 'Inès', beerName: 'C', addedAt: '2026-12-24T18:00:00' }),
    ]
    expect(namesOf(groupFeed(feed))).toEqual([
      ['Inès', ['A', 'C']],
      ['Lucas', ['B']],
    ])
  })

  it('starts a new group at midnight on the phone', () => {
    const feed = [
      friendBeerWith({ beerName: 'After', addedAt: '2026-12-24T00:01:00' }),
      friendBeerWith({ beerName: 'Before', addedAt: '2026-12-23T23:59:00' }),
    ]
    expect(namesOf(groupFeed(feed))).toEqual([
      ['Inès', ['After']],
      ['Inès', ['Before']],
    ])
  })

  it('dates a group by its latest beer', () => {
    const [group] = groupFeed([
      friendBeerWith({ addedAt: '2026-12-24T20:00:00' }),
      friendBeerWith({ addedAt: '2026-12-24T18:00:00' }),
    ])
    expect(group?.latest).toEqual(new Date('2026-12-24T20:00:00'))
  })
})
