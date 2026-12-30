import { describe, expect, it } from 'vitest'
import { findBreweries } from '@/features/breweries/foundBreweries'
import { breweryIn } from '@/features/breweries/testBreweries'
import { toCollectedBeer } from '@/features/collection/collectedBeer'
import { ownedBeer } from '@/features/collection/testBeers'
import { groupBreweries, groupOf, nameGroup, steadyScale } from './groups'
import { placeBreweries } from './placedBreweries'

const FAR = 0.015
const NEAR = 1

const placed = (...breweries: readonly ReturnType<typeof breweryIn>[]) =>
  placeBreweries(findBreweries(breweries, []))

const LILLE = breweryIn('Lille', 'Fable')
const ROUBAIX = breweryIn('Roubaix', 'Ruse')
const LYON = breweryIn('Lyon', 'Leurre')

const namesIn = (scale: number, ...breweries: readonly ReturnType<typeof breweryIn>[]) =>
  groupBreweries(placed(...breweries), scale).map((group) =>
    group.breweries.map(({ name }) => name).toSorted((one, other) => one.localeCompare(other)),
  )

describe('groupBreweries', () => {
  it('gathers the neighbors from afar, and parts them from close', () => {
    expect(namesIn(0.1, LILLE, ROUBAIX, LYON)).toEqual([['Fable', 'Ruse'], ['Leurre']])
    expect(namesIn(FAR, LILLE, ROUBAIX, LYON)).toEqual([['Fable', 'Leurre', 'Ruse']])
    expect(namesIn(NEAR, LILLE, ROUBAIX, LYON)).toHaveLength(2)
  })

  it('keeps together two breweries of the same place, however close I look', () => {
    expect(namesIn(NEAR, LILLE, breweryIn('Lille', 'Songe'))).toEqual([['Fable', 'Songe']])
  })

  it('puts first the breweries that I found', () => {
    const mine = [toCollectedBeer(ownedBeer({ id: 'songe blonde' }))]
    const breweries = placeBreweries(
      findBreweries([LILLE, breweryIn('Lille', 'Bobard'), LYON, breweryIn('Lyon', 'Songe')], mine),
    )
    const [group] = groupBreweries(breweries, FAR)
    expect(group?.breweries.map(({ name }) => name)[0]).toBe('Songe')
  })

  it('finds the group of a brewery again after a zoom', () => {
    const breweries = placed(LILLE, ROUBAIX, LYON)
    const chosen = groupOf(groupBreweries(breweries, FAR), 'leurre')
    expect(chosen?.breweries).toHaveLength(3)
    expect(groupOf(groupBreweries(breweries, 0.1), 'leurre')?.breweries).toHaveLength(1)
    expect(groupOf(groupBreweries(breweries, 0.1), 'gone')).toBeUndefined()
  })
})

describe('steadyScale', () => {
  it('moves by steps, so that the caps do not jump during a pinch', () => {
    expect(steadyScale(0.26)).toBe(steadyScale(0.3))
    expect(steadyScale(0.24)).toBeLessThan(steadyScale(0.26))
  })
})

describe('nameGroup', () => {
  const everywhere = placed(LILLE, ROUBAIX, LYON, breweryIn('Liège', 'Songe', { country: 'be' }))
  const named = (...breweries: readonly ReturnType<typeof breweryIn>[]) => {
    const [group] = groupBreweries(placed(...breweries), FAR)
    return group && nameGroup(group, everywhere)
  }

  it('says the country when all its breweries are there', () => {
    expect(named(LILLE, ROUBAIX, LYON)).toEqual({ kind: 'country', country: 'fr' })
  })

  it('says the closest city when there are several', () => {
    expect(named(LILLE, ROUBAIX)).toMatchObject({ kind: 'around' })
  })

  it('counts the countries when the group goes too far for a city', () => {
    const abroad = [
      breweryIn('Liège', 'Songe', { country: 'be' }),
      breweryIn('Dublin', 'Bobard', { country: 'ie' }),
    ]
    expect(named(LILLE, ...abroad)).toEqual({ kind: 'countries', count: 3 })
  })

  it('says the city when there is only one', () => {
    expect(named(LILLE)).toEqual({ kind: 'city', name: 'Lille' })
  })

  it('says the brewery when its city is unknown', () => {
    expect(named({ ...LILLE, city: null })).toEqual({ kind: 'brewery', name: 'Fable' })
  })
})
