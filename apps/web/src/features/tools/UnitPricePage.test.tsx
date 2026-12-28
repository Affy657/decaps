import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { axe } from 'vitest-axe'
import { collectionOf, ownedBeer } from '@/features/collection/testBeers'
import { keepLanguageChoice, type Language } from '@/shared/i18n/languages'
import { loadPageTexts } from '@/shared/i18n/pageTexts'
import { refusal, stubApi } from '@/shared/test/answers'
import { withApp } from '@/shared/test/withApp'
import { UnitPricePage } from './UnitPricePage'

const STRONG = ownedBeer({
  id: 'canular',
  name: 'Canular',
  alcoholByVolume: 8.5,
  formats: [
    {
      format: 'can50',
      volumeCentiliters: 50,
      addedAt: '2026-12-01T20:00:00Z',
      correctableCode: null,
    },
  ],
})

async function openPage(language: Language = 'fr') {
  keepLanguageChoice(language)
  const router = createMemoryRouter([
    { path: '/', loader: loadPageTexts, Component: UnitPricePage },
  ])
  const view = render(withApp(<RouterProvider router={router} />, language))
  await screen.findByRole('heading', { level: 1 })
  return view
}

const type = (label: string, text: string) => userEvent.type(screen.getByLabelText(label), text)

const result = () => within(screen.getByRole('status'))

describe('UnitPricePage', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
    localStorage.clear()
  })

  it('gives the price of a unit from what the member types', async () => {
    stubApi({ 'GET /me/collection': () => Response.json(collectionOf()) })
    await openPage()
    await type('Quantité (cl)', '50')
    await type('Degré (%)', '5')
    expect(screen.getByRole('status')).toBeEmptyDOMElement()
    await type('Prix (€)', '2,50')
    expect(result().getByText('Une unité coûte').nextSibling).toHaveTextContent('1,25 €')
    expect(result().getByText('Unités d’alcool').nextSibling).toHaveTextContent('2')
  })

  it('fills in a beer of the collection, and empties it when it is taken back', async () => {
    stubApi({ 'GET /me/collection': () => Response.json(collectionOf(ownedBeer(), STRONG)) })
    await openPage()
    const beer = await screen.findByLabelText('Bière')
    expect(
      within(beer)
        .getAllByRole('option')
        .map(({ textContent }) => textContent),
    ).toEqual(['Pas dans ma collection', 'Canular, canette 50 cl', 'Postiche, bouteille 33 cl'])
    await userEvent.selectOptions(beer, 'Canular, canette 50 cl')
    expect(screen.getByLabelText('Quantité (cl)')).toHaveValue('50')
    expect(screen.getByLabelText('Degré (%)')).toHaveValue('8,5')
    await userEvent.selectOptions(beer, 'Pas dans ma collection')
    expect(screen.getByLabelText('Quantité (cl)')).toHaveValue('')
  })

  it('works without the collection', async () => {
    stubApi({ 'GET /me/collection': refusal(500, 'unexpected') })
    await openPage('en')
    await type('Amount (cl)', '25')
    await type('Strength (%)', '5')
    await type('Price (€)', '1.2')
    expect(result().getByText('€1.20')).toBeVisible()
    expect(screen.queryByLabelText('Beer')).not.toBeInTheDocument()
  })

  it('says what is wrong with each number', async () => {
    stubApi({ 'GET /me/collection': () => Response.json(collectionOf()) })
    await openPage()
    await type('Quantité (cl)', '0')
    await type('Degré (%)', '101')
    await type('Prix (€)', 'deux')
    expect(screen.getAllByRole('alert').map(({ textContent }) => textContent)).toEqual([
      'Écris un nombre comme 33.',
      'Écris un degré comme 5,5.',
      'Écris un prix comme 2,50.',
    ])
    expect(screen.getByRole('status')).toBeEmptyDOMElement()
  })

  it('has no price for a beer without alcohol', async () => {
    stubApi({ 'GET /me/collection': () => Response.json(collectionOf()) })
    await openPage()
    await type('Quantité (cl)', '33')
    await type('Degré (%)', '0')
    await type('Prix (€)', '2')
    expect(result().getByText(/pas d’alcool dans cette bière/)).toBeVisible()
  })

  it('has no accessibility problem', async () => {
    stubApi({ 'GET /me/collection': () => Response.json(collectionOf(STRONG)) })
    const { container } = await openPage()
    await userEvent.selectOptions(await screen.findByLabelText('Bière'), 'Canular, canette 50 cl')
    await type('Prix (€)', '3')
    expect(await axe(container)).toHaveNoViolations()
  })
})
