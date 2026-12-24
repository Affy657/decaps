import { render, screen } from '@testing-library/react'
import { expect, it } from 'vitest'
import { useTexts } from '@/shared/i18n/useTexts'
import { withTexts } from '@/shared/test/withTexts'
import { factsOf } from './beerFacts'

function Facts({ beer }: { readonly beer: Parameters<typeof factsOf>[0] }) {
  return <p role="note">{factsOf(beer, useTexts())}</p>
}

it('describes a beer in one line', () => {
  render(withTexts(<Facts beer={{ color: 'red', style: 'fruit', alcoholByVolume: 4.5 }} />))
  expect(screen.getByRole('note')).toHaveTextContent('Rouge, fruitée, 4,5 %')
})

it('stays silent about a beer that nobody checked yet', () => {
  render(withTexts(<Facts beer={{ color: null, style: null, alcoholByVolume: null }} />))
  expect(screen.getByRole('note')).toBeEmptyDOMElement()
})
