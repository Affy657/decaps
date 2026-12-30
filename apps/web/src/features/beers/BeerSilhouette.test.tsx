import { render } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { axe } from 'vitest-axe'
import { FORMAT_SHAPES } from '@/shared/components/FormatIcon/formatShapes'
import { BeerSilhouette } from './BeerSilhouette'
import { closureShape } from './closureShapes'

const outlineOf = (container: HTMLElement) => container.querySelector('path')?.getAttribute('d')

describe('BeerSilhouette', () => {
  it('writes the initials of the beer, only for the eyes', async () => {
    const { container } = render(
      <BeerSilhouette name="Fausse Piste Pin" color="amber" format="bottle33" />,
    )
    expect(container).toHaveTextContent('FP')
    expect(container.firstElementChild).toHaveAttribute('aria-hidden', 'true')
    expect(await axe(container)).toHaveNoViolations()
  })

  it.each([
    ['blonde', 'var(--beer-blonde)'],
    [null, 'var(--beer-uncolored)'],
  ] as const)('has a label tinted in the color of the beer: %s', (color, tint) => {
    const { container } = render(<BeerSilhouette name="Pipeau" color={color} format="can33" />)
    expect(container.querySelector('rect')).toBeInTheDocument()
    expect(container.firstElementChild).toHaveAttribute('style', expect.stringContaining(tint))
  })

  it.each([
    ['bottle33', 'glass'],
    ['aluminumBottle33', 'metal'],
    ['can33', 'metal'],
    ['keg500', 'metal'],
  ] as const)('makes %s out of %s', (format, material) => {
    const { container } = render(<BeerSilhouette name="Pipeau" color="amber" format={format} />)
    expect(container.querySelector(`.${material}`)).toBeInTheDocument()
  })

  it.each([
    ['blonde', false],
    ['black', true],
  ] as const)('writes in white on a dark label only: %s', (color, isDark) => {
    const { getByText } = render(<BeerSilhouette name="Pipeau" color={color} format="can33" />)
    expect(getByText('P').classList.contains('onDark')).toBe(isDark)
  })

  it('has the shape of the format', () => {
    const shapes = (['bottle33', 'can33', 'keg500'] as const).map((format) =>
      outlineOf(render(<BeerSilhouette name="Pipeau" color="amber" format={format} />).container),
    )
    expect(new Set(shapes)).toHaveProperty('size', 3)
  })

  it.each(['bottle33', 'swingTopBottle50', 'plasticBottle50', 'keg200'] as const)(
    'puts the closure of %s inside the white outline',
    (format) => {
      const { container } = render(<BeerSilhouette name="Pipeau" color="amber" format={format} />)
      const { solid } = closureShape(FORMAT_SHAPES[format])
      expect(outlineOf(container)).toContain(solid)
    },
  )

  it('leaves a can without a closure', () => {
    expect(closureShape(FORMAT_SHAPES.can33).solid).toBe('')
  })

  it.each([
    ['swingTopBottle50', 'bottle50'],
    ['growler189', 'magnum150'],
    ['aluminumBottle47', 'bottle50'],
  ] as const)('draws what tells %s from %s', (format, plain) => {
    const drawn = (name: typeof format | typeof plain) =>
      [
        ...render(
          <BeerSilhouette name="Pipeau" color="amber" format={name} />,
        ).container.querySelectorAll('path'),
      ].filter((path) => path.getAttribute('d')).length
    expect(drawn(format)).toBeGreaterThan(drawn(plain))
  })
})
