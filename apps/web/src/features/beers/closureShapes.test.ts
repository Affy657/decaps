import { describe, expect, it } from 'vitest'
import { FORMAT_SHAPES } from '@/shared/components/FormatIcon/formatShapes'
import type { BeerFormat } from '@/shared/domain/format'
import { closureShape } from './closureShapes'

const closureOf = (format: BeerFormat) => closureShape(FORMAT_SHAPES[format])
const teethOf = (format: BeerFormat) => closureOf(format).solid.match(/q/g)?.length ?? 0

describe('closureShape', () => {
  it('draws a different closure for a crown, a swing top, a screw cap and a keg', () => {
    const closures = (['bottle50', 'swingTopBottle50', 'plasticBottle50', 'keg200'] as const).map(
      (format) => closureOf(format).solid,
    )
    expect(new Set(closures)).toHaveProperty('size', 4)
  })

  it('crimps a wide crown with more teeth than a narrow one', () => {
    expect(teethOf('bottle33')).toBeGreaterThan(2)
    expect(teethOf('solomon1800')).toBeGreaterThan(teethOf('bottle33'))
  })

  it('holds only the stopper of a swing top with a wire', () => {
    expect(closureOf('swingTopBottle50').wire).not.toBe('')
    expect(closureOf('bottle50').wire).toBe('')
  })

  it('grooves only a screw cap', () => {
    expect(closureOf('plasticBottle50').grooves).not.toBe('')
    expect(closureOf('bottle50').grooves).toBe('')
  })
})
