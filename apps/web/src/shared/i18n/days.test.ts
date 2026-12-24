import { describe, expect, it } from 'vitest'
import { dayNamesIn } from './days'
import { fr } from './fr'

const NOW = new Date('2026-12-24T09:00:00')
const french = dayNamesIn('fr-FR')
const english = dayNamesIn('en-US')

describe('dayNamesIn', () => {
  it.each([
    ['2026-12-24T00:10:00', 'Aujourd’hui', 'Today'],
    ['2026-12-23T23:50:00', 'Hier', 'Yesterday'],
    ['2026-12-22T12:00:00', 'Mardi', 'Tuesday'],
    ['2026-12-18T12:00:00', 'Vendredi', 'Friday'],
    ['2026-12-17T12:00:00', '17 décembre', 'December 17'],
    ['2025-12-24T12:00:00', '24 décembre 2025', 'December 24, 2025'],
  ])('names %s', (date, inFrench, inEnglish) => {
    expect(french(new Date(date), NOW)).toBe(inFrench)
    expect(english(new Date(date), NOW)).toBe(inEnglish)
  })

  it('names the first of a month as the French do', () => {
    expect(fr.activity.day(new Date('2026-12-01T12:00:00'), NOW)).toBe('1er décembre')
  })
})
