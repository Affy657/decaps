import { describe, expectTypeOf, it } from 'vitest'
import type { BeerColor, BeerStyle, Container } from '../domain/beer'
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

  it('uses the same containers as the domain', () => {
    expectTypeOf<components['schemas']['BeerContainer']>().toEqualTypeOf<Container>()
  })
})
