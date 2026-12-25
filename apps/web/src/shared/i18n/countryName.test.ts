import { expect, it } from 'vitest'
import { countryName } from './countryName'
import { en } from './en'
import { fr } from './fr'

it('names a country in the language of the member', () => {
  expect([fr, en].map((texts) => countryName('de', texts))).toEqual(['Allemagne', 'Germany'])
})
