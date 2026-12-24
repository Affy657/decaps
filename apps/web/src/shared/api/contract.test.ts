import { describe, expectTypeOf, it } from 'vitest'
import type { BeerColor, BeerStyle } from '../domain/beer'
import type { BeerFormat } from '../domain/format'
import type { ApiErrorCode } from './errors'
import type { components } from './generated/schema'

describe('API contract', () => {
  it('uses the same beer colors as the domain', () => {
    expectTypeOf<components['schemas']['BeerColor']>().toEqualTypeOf<BeerColor>()
  })

  it('uses the same beer styles as the domain', () => {
    expectTypeOf<NonNullable<components['schemas']['BeerStyle']>>().toEqualTypeOf<BeerStyle>()
  })

  it('knows every error code', () => {
    expectTypeOf<components['schemas']['ErrorCode']>().toEqualTypeOf<ApiErrorCode>()
  })

  it('uses the same formats as the domain', () => {
    expectTypeOf<NonNullable<components['schemas']['BeerFormat']>>().toEqualTypeOf<BeerFormat>()
  })
})
