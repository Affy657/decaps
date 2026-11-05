import { describe, expectTypeOf, it } from 'vitest'
import type { BeerColor, Container } from '../domain/beer'
import type { components } from './generated/schema'

describe('API contract', () => {
  it('uses the same beer colors as the domain', () => {
    expectTypeOf<components['schemas']['BeerColor']>().toEqualTypeOf<BeerColor>()
  })

  it('uses the same containers as the domain', () => {
    expectTypeOf<components['schemas']['BeerContainer']>().toEqualTypeOf<Container>()
  })
})
