import { renderHook } from '@testing-library/react'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { collectionOf, ownedBeer } from '@/features/collection/testBeers'
import { ownedExtra } from '@/features/extras/testExtras'
import { keepLanguageChoice } from '@/shared/i18n/languages'
import { loadPageTexts, type PageTexts } from '@/shared/i18n/pageTexts'
import { useTexts } from '@/shared/i18n/useTexts'
import { SAMPLE_PROFILE } from '@/shared/test/answers'
import type { ReactNode } from 'react'
import { UNKNOWN_TASTE } from '@/shared/domain/taste'
import { withTexts } from '@/shared/test/withTexts'
import type { MemberData } from './useMyData'
import { memberSheets } from './memberSheets'

const MADE_AT = new Date('2026-12-28T20:00:00Z')

let page: PageTexts['myData']

function sheetsOf(data: Partial<MemberData>) {
  const shared = renderHook(useTexts, {
    wrapper: ({ children }: { readonly children: ReactNode }) => withTexts(children),
  }).result.current
  const whole = { profile: SAMPLE_PROFILE, collection: collectionOf(), extras: [], ...data }
  const [profile, collection, formats, extras] = memberSheets(whole, MADE_AT, { shared, page })
  return { profile, collection, formats, extras }
}

const TASTED = ownedBeer({
  name: 'Canular Cerise',
  brand: 'Canular',
  variant: 'Cerise',
  color: 'red',
  style: 'fruit',
  alcoholByVolume: 4.5,
  rating: 3.5,
  liked: true,
  taste: { ...UNKNOWN_TASTE, sour: 4, fruity: 5 },
  addedAt: '2026-12-24T12:00:00Z',
  formats: [
    {
      format: 'bottle33',
      volumeCentiliters: 33,
      addedAt: '2026-12-24T12:00:00Z',
      correctableCode: null,
    },
    {
      format: 'can50',
      volumeCentiliters: 50,
      addedAt: '2026-12-26T12:00:00Z',
      correctableCode: null,
    },
  ],
  favoriteFormat: 'can50',
})

describe('the sheets of a member', () => {
  beforeAll(async () => {
    keepLanguageChoice('fr')
    page = (await loadPageTexts()).myData
  })

  afterAll(() => {
    localStorage.clear()
  })

  it('begin with the profile', () => {
    const profile = { ...SAMPLE_PROFILE, description: 'Amateur de mousse' }
    expect(sheetsOf({ profile }).profile).toEqual({
      name: 'Profil',
      rows: [
        [
          'Pseudo',
          'Description',
          'Couleur de ta pastille',
          'Langue',
          'Membre depuis le',
          'Fichier créé le',
        ],
        [
          'Adrien',
          'Amateur de mousse',
          'Verte',
          'Français',
          new Date('2026-12-24T12:00:00Z'),
          MADE_AT,
        ],
      ],
    })
  })

  it('hold each beer with everything the member said about it', () => {
    const collection = { ...collectionOf(TASTED), favorites: ['other', TASTED.id] }
    const [headings, beer] = sheetsOf({ collection }).collection?.rows ?? []
    expect(headings?.map((heading, column) => [heading, beer?.[column]])).toEqual([
      ['Bière', 'Canular Cerise'],
      ['Marque', 'Canular'],
      ['Variante', 'Cerise'],
      ['Style', 'Fruitée'],
      ['Couleur', 'Rouge'],
      ['Alcool (%)', 4.5],
      ['Ajout', new Date('2026-12-24T12:00:00Z')],
      ['Note sur 5', 3.5],
      ['Cœur', 'Oui'],
      ['Amère, sur 5', null],
      ['Sucrée, sur 5', null],
      ['Acide, sur 5', 4],
      ['Fruitée, sur 5', 5],
      ['Grillée, sur 5', null],
      ['Rang dans les favoris', 2],
      ['Format préféré', 'Canette 50 cl'],
    ])
  })

  it('leave empty what nobody knows or said', () => {
    const unknown = ownedBeer({ brand: null, variant: null, style: null, color: null })
    const collection = collectionOf({ ...unknown, alcoholByVolume: null })
    const [, beer] = sheetsOf({ collection }).collection?.rows ?? []
    expect(beer?.filter((cell) => cell !== null)).toEqual(['Postiche', new Date(unknown.addedAt)])
  })

  it('give each format its line, with its day', () => {
    expect(sheetsOf({ collection: collectionOf(TASTED) }).formats).toEqual({
      name: 'Formats',
      rows: [
        ['Bière', 'Format', 'Ajout'],
        ['Canular Cerise', 'Bouteille 33 cl', new Date('2026-12-24T12:00:00Z')],
        ['Canular Cerise', 'Canette 50 cl', new Date('2026-12-26T12:00:00Z')],
      ],
    })
  })

  it('keep their headings without a beer', () => {
    const { collection, formats } = sheetsOf({})
    expect(collection?.rows).toHaveLength(1)
    expect(formats?.rows).toHaveLength(1)
  })

  it('gives the cans without beer a sheet of their own, once there is one', () => {
    expect(sheetsOf({}).extras).toBeUndefined()
    const { extras } = sheetsOf({ extras: [ownedExtra('Turbo Mouette', { rating: 4 })] })
    expect(extras?.name).toBe('Hors-série')
    expect(extras?.rows).toEqual([
      ['Canette', 'Famille', 'Format', 'Ajout', 'Note sur 5', 'Cœur'],
      [
        'Turbo Mouette',
        'Boisson énergisante',
        'Canette fine 25 cl',
        new Date('2026-12-12T20:00:00Z'),
        4,
        null,
      ],
    ])
  })
})
