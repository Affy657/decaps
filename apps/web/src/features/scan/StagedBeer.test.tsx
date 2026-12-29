import { render, screen } from '@testing-library/react'
import { expect, it } from 'vitest'
import { beerWith, formatWith } from '@/features/collection/testBeers'
import { withApp } from '@/shared/test/withApp'
import landing from './landing.module.css'
import { StagedBeer } from './StagedBeer'

const BEER = beerWith({ formats: [formatWith('can50')] })

const landingOf = (text: string) => {
  const piece = screen.getByText(text).closest(`.${landing['fall']}, .${landing['slap']}`)
  return piece?.classList.contains(String(landing['fall'])) ? 'falls' : 'sticks on'
}

it('lets the cap and the format fall on a beer already known', () => {
  render(withApp(<StagedBeer beer={BEER} format="can50" cap="2 formats" />))
  expect(landingOf('2 formats')).toBe('falls')
  expect(landingOf('50 cl')).toBe('falls')
})

it('keeps the format tag for the end when the cap of a new beer opens', () => {
  render(withApp(<StagedBeer beer={BEER} format="can50" cap="19e" uncapping opensUncapping />))
  expect(landingOf('50 cl')).toBe('sticks on')
})
