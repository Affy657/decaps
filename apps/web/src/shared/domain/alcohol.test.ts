import { describe, expect, it } from 'vitest'
import type { BeerFormat } from './format'
import { alcoholUnitsIn, isSaidAlcoholFree, percentageIn, withoutAlcoholFreeWords } from './alcohol'

describe('the alcohol units of a beer', () => {
  it.each<[BeerFormat, number, number]>([
    ['bottle25', 5, 1],
    ['bottle33', 5, 1.3],
    ['can50', 5, 2],
    ['bottle75', 6, 3.6],
    ['bottle37', 5, 1.5],
    ['keg500', 5, 20],
    ['can33', 0, 0],
  ])('counts 10 g of pure alcohol for one: %s at %d%% holds %d', (format, strength, units) => {
    expect(alcoholUnitsIn(format, strength)).toBe(units)
  })

  it('stays unknown when the strength is unknown', () => {
    expect(alcoholUnitsIn('can33', null)).toBeNull()
  })
})

describe('the strength read on a label', () => {
  it.each([
    ['5,5', 5.5],
    [' 5.5 % ', 5.5],
    ['0%', 0],
    ['101', null],
    ['5,55', null],
    ['fort', null],
  ])('reads "%s"', (typed, strength) => {
    expect(percentageIn(typed)).toBe(strength)
  })
})

describe('the words of a beer without alcohol', () => {
  it.each([
    'Canular Sans Alcool',
    'Canular 0,0',
    'Canular 0.0%',
    'Canular 0,0 % Blonde',
    'Canular 0,00 %',
    'Canular0.0',
    'Canular 0 %',
    'Canular 0°',
    'Canular Alcohol-Free',
    'Canular Alkoholfreies Pils',
    'Canular désalcoolisée',
    'Canular Zéro Alcool',
  ])('are found in %s', (name) => {
    expect(isSaidAlcoholFree(name)).toBe(true)
  })

  it.each([
    'Canular',
    'Canular 10,0 %',
    'Canular 10 %',
    'Canular 5.0',
    'Canular 0,05',
    'Canular 2000',
  ])('are not in %s', (name) => {
    expect(isSaidAlcoholFree(name)).toBe(false)
  })

  it.each([
    ['Canular Sans Alcool Blonde', 'Canular Blonde'],
    ['0,0 % Canular sans alcool', 'Canular'],
    ['Canular 0.0 Sans Alcool', 'Canular'],
    ['Canular Sans Alcool 0 %', 'Canular'],
    ['Canular 10,0 %', 'Canular 10,0 %'],
    ['Sans alcool', ''],
  ])('leave %s', (name, rest) => {
    expect(withoutAlcoholFreeWords(name)).toBe(rest)
  })
})
