import { describe, expect, it } from 'vitest'
import { BEER_FORMATS } from '@/shared/domain/format'
import { FORMAT_FAMILIES, formatsIn } from './formatFamilies'

describe('formatFamilies', () => {
  it('puts every format in a single family, besides the usual ones', () => {
    const sorted = FORMAT_FAMILIES.filter((family) => family !== 'usual').flatMap(formatsIn)
    expect(sorted).toHaveLength(BEER_FORMATS.length)
    expect(new Set(sorted)).toEqual(new Set(BEER_FORMATS))
  })

  it('calls a bottle large above one liter', () => {
    expect(formatsIn('bottle')).toContain('bottle100')
    expect(formatsIn('large')[0]).toBe('bottle120')
  })
})
