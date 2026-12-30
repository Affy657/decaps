import { describe, expect, it } from 'vitest'
import { dayNamesIn, momentIn } from './days'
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

describe('momentIn', () => {
  const inFrench = momentIn('fr-FR')
  const inEnglish = momentIn('en-US')

  it.each([
    ['2026-12-24T09:00:30', 'maintenant', 'now'],
    ['2026-12-24T08:59:30', 'maintenant', 'now'],
    ['2026-12-24T08:55:00', 'il y a 5\u00a0min', '5 min. ago'],
    ['2026-12-24T07:30:00', 'il y a 1\u00a0h', '1 hr. ago'],
    ['2026-12-24T07:00:00', '07:00', '7:00 AM'],
    ['2026-12-23T23:50:00', '23:50', '11:50 PM'],
    ['2026-12-22T12:00:00', 'mardi', 'Tuesday'],
    ['2026-12-17T12:00:00', '17 décembre', 'December 17'],
  ])('tells when %s was', (date, frenchMoment, englishMoment) => {
    expect(inFrench(new Date(date), NOW)).toBe(frenchMoment)
    expect(inEnglish(new Date(date), NOW).replaceAll('\u202f', ' ')).toBe(englishMoment)
  })
})
