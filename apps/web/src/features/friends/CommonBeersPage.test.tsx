import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { axe } from 'vitest-axe'
import { collectionOf, ownedBeer } from '@/features/collection/testBeers'
import type { MemberBeer, OwnedBeer } from '@/shared/api/client'
import { SAMPLE_PROFILE, stubApi } from '@/shared/test/answers'
import { openFriends } from './openFriends'
import { memberBeerWith, profileWith } from './testFriends'

const ADDRESS = '/app/members/Lucas/comparison/beers'

const MINE = [
  ownedBeer({ id: 'pipeau', name: 'Pipeau', rating: 4 }),
  ownedBeer({ id: 'sornette', name: 'Sornette' }),
  ownedBeer({ id: 'mine', name: 'Postiche' }),
]

const answerWith = (theirs: readonly MemberBeer[], mine: readonly OwnedBeer[] = MINE) =>
  stubApi({
    'GET /me': () => Response.json(SAMPLE_PROFILE),
    'GET /me/collection': () => Response.json(collectionOf(...mine)),
    'GET /members/Lucas': () => Response.json(profileWith()),
    'GET /members/Lucas/collection': () => Response.json(theirs),
  })

describe('CommonBeersPage', () => {
  afterEach(() => vi.unstubAllGlobals())

  it('lists the beers that we both have, with the rating of each', async () => {
    answerWith([
      memberBeerWith({ id: 'pipeau', name: 'Pipeau', rating: 2.5 }),
      memberBeerWith({ id: 'sornette', name: 'Sornette', rating: 5 }),
    ])
    const { container } = openFriends(ADDRESS)
    const beers = within(await screen.findByRole('list', { name: '2 bières en commun' }))
    expect(screen.getByRole('heading', { name: '2 bières en commun', level: 1 })).toBeVisible()
    expect(beers.getAllByRole('link').map(({ ariaLabel }) => ariaLabel)).toEqual([
      'Pipeau, toi 4 sur 5, Lucas 2,5 sur 5',
      'Sornette, toi sans note, Lucas 5 sur 5',
    ])
    expect(beers.getByRole('link', { name: /Pipeau/ })).toHaveAttribute(
      'href',
      '/app/collection/pipeau',
    )
    expect(await axe(container)).toHaveNoViolations()
  })

  it('says when we have no beer in common', async () => {
    answerWith([])
    openFriends(ADDRESS)
    expect(
      await screen.findByRole('heading', { name: 'Pas encore de bière en commun' }),
    ).toBeInTheDocument()
  })

  it('goes back to the comparison when it is the first screen opened', async () => {
    answerWith([])
    const { router } = openFriends(ADDRESS)
    await userEvent.click(await screen.findByRole('button', { name: 'Retour' }))
    expect(router.state.location.pathname).toBe('/app/members/Lucas')
  })

  it('searches a long list by name', async () => {
    const names = Array.from({ length: 13 }, (_, place) => `Bobard ${place}`)
    answerWith(
      names.map((name) => memberBeerWith({ id: name, name })),
      names.map((name) => ownedBeer({ id: name, name })),
    )
    openFriends(ADDRESS)
    const field = await screen.findByRole('searchbox', { name: 'Chercher une bière' })
    await userEvent.type(field, 'bobard 12')
    expect(screen.getAllByRole('listitem')).toHaveLength(1)
    await userEvent.type(field, '3')
    expect(
      screen.getByText('Aucune bière à l’horizon', { selector: '[aria-live]' }),
    ).toBeInTheDocument()
  })
})
