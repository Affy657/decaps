import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { axe } from 'vitest-axe'
import { collectionOf, ownedBeer } from '@/features/collection/testBeers'
import type { Language } from '@/shared/i18n/languages'
import { refusal, stubApi } from '@/shared/test/answers'
import { openTool } from './openTool'
import { UnitPricePage } from './UnitPricePage'

const STRONG = ownedBeer({
  id: 'canular',
  name: 'Canular',
  alcoholByVolume: 8.5,
  formats: [
    {
      format: 'can50',
      volumeCentiliters: 50,
      addedAt: '2026-12-20T20:00:00Z',
      correctableCode: null,
    },
  ],
})

const MANY = Array.from({ length: 40 }, (_, place) =>
  ownedBeer({ id: `bobard-${place}`, name: `Bobard ${place}` }),
)

const openPage = (language?: Language) => openTool(UnitPricePage, language)

const type = (label: string, text: string) => userEvent.type(screen.getByLabelText(label), text)

const result = () => screen.getByRole('status')

async function openPicker() {
  await userEvent.click(await screen.findByRole('button', { name: 'Choisir dans ma collection' }))
  return within(screen.getByRole('dialog', { name: 'Quelle bière ?' }))
}

const beersIn = (picker: Awaited<ReturnType<typeof openPicker>>) =>
  picker.getAllByRole('listitem').map((item) => within(item).getByRole('button'))

describe('UnitPricePage', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
    localStorage.clear()
  })

  it('gives the price of a unit from what the member types', async () => {
    stubApi({ 'GET /me/collection': () => Response.json(collectionOf()) })
    await openPage()
    expect(result()).toHaveTextContent('Choisis une bière et écris son prix.')
    await type('Quantité (cl)', '50')
    await type('Degré (%)', '5')
    expect(result()).toHaveTextContent('Écris le prix de cette bière.')
    await type('Prix (€)', '2,50')
    expect(result()).toHaveTextContent('1,25 €')
    expect(result()).toHaveTextContent('Cette bière contient 2 unités d’alcool.')
  })

  it('fills in a usual amount with one touch', async () => {
    stubApi({ 'GET /me/collection': () => Response.json(collectionOf()) })
    await openPage()
    const half = screen.getByRole('button', { name: '50 cl' })
    await userEvent.click(half)
    expect(screen.getByLabelText('Quantité (cl)')).toHaveValue('50')
    expect(half).toHaveAttribute('aria-pressed', 'true')
  })

  it('takes a beer of the collection, the last one added first', async () => {
    stubApi({ 'GET /me/collection': () => Response.json(collectionOf(ownedBeer(), STRONG)) })
    await openPage()
    const picker = await openPicker()
    expect(beersIn(picker).map((button) => button.getAttribute('aria-label'))).toEqual([
      expect.stringMatching(/^Canular, canette 50\scl, 8,5\s%$/),
      expect.stringMatching(/^Postiche, bouteille 33\scl, 5\s%$/),
    ])
    await userEvent.click(picker.getByRole('button', { name: /^Canular/ }))
    expect(screen.getByLabelText('Quantité (cl)')).toHaveValue('50')
    expect(screen.getByLabelText('Degré (%)')).toHaveValue('8,5')
    expect(screen.queryByRole('button', { name: '25 cl' })).not.toBeInTheDocument()
  })

  it('goes back to a beer typed by hand', async () => {
    stubApi({ 'GET /me/collection': () => Response.json(collectionOf(STRONG)) })
    await openPage()
    await userEvent.click((await openPicker()).getByRole('button', { name: /^Canular/ }))
    await userEvent.click(screen.getByRole('button', { name: /^Changer de bière/ }))
    await userEvent.click(screen.getByRole('button', { name: 'Pas dans ma collection' }))
    expect(screen.getByLabelText('Quantité (cl)')).toHaveValue('')
    expect(screen.getByRole('button', { name: 'Choisir dans ma collection' })).toBeVisible()
  })

  it('searches a long collection, and folds it', async () => {
    stubApi({ 'GET /me/collection': () => Response.json(collectionOf(...MANY)) })
    await openPage()
    const picker = await openPicker()
    expect(beersIn(picker)).toHaveLength(20)
    await userEvent.click(picker.getByRole('button', { name: 'Voir les 20 autres' }))
    expect(beersIn(picker)).toHaveLength(40)
    const search = picker.getByRole('searchbox', { name: 'Chercher une bière' })
    await userEvent.type(search, 'bobard 39')
    expect(beersIn(picker)).toHaveLength(1)
    await userEvent.type(search, '9')
    expect(picker.getByText('Aucune bière ne correspond')).toBeVisible()
    expect(picker.getByRole('button', { name: 'Pas dans ma collection' })).toBeVisible()
  })

  it('works without the collection', async () => {
    stubApi({ 'GET /me/collection': refusal(500, 'unexpected') })
    await openPage('en')
    await type('Amount (cl)', '25')
    await type('Strength (%)', '5')
    await type('Price (€)', '1.2')
    expect(result()).toHaveTextContent('€1.20')
    expect(
      screen.queryByRole('button', { name: 'Choose from my collection' }),
    ).not.toBeInTheDocument()
  })

  it('says what is wrong with each number', async () => {
    stubApi({ 'GET /me/collection': () => Response.json(collectionOf()) })
    await openPage()
    await type('Quantité (cl)', '0')
    await type('Degré (%)', '101')
    await type('Prix (€)', 'deux')
    expect(screen.getAllByRole('alert')).toHaveLength(2)
    await userEvent.tab()
    expect(screen.getAllByRole('alert').map(({ textContent }) => textContent)).toEqual([
      'Écris un nombre comme 33.',
      'Écris un degré comme 5,5.',
      'Écris un prix comme 2,50.',
    ])
    expect(result()).toHaveTextContent('Choisis une bière et écris son prix.')
  })

  it('has no price for a beer without alcohol', async () => {
    stubApi({ 'GET /me/collection': () => Response.json(collectionOf()) })
    await openPage()
    await type('Quantité (cl)', '33')
    await type('Degré (%)', '0')
    await type('Prix (€)', '2')
    expect(result()).toHaveTextContent('pas d’alcool dans cette bière')
  })

  it('has no accessibility problem', async () => {
    stubApi({ 'GET /me/collection': () => Response.json(collectionOf(STRONG, ...MANY)) })
    const { container } = await openPage()
    await openPicker()
    expect(await axe(container)).toHaveNoViolations()
    await userEvent.click(screen.getByRole('button', { name: /^Canular/ }))
    await type('Prix (€)', '3')
    expect(await axe(container)).toHaveNoViolations()
  })
})
