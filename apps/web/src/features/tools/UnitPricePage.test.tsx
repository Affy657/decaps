import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { axe } from 'vitest-axe'
import { collectionOf, ownedBeer } from '@/features/collection/testBeers'
import { keepComparedPrices, readComparedPrices } from '@/shared/comparedPrices'
import type { Language } from '@/shared/i18n/languages'
import { readRecentBeers, rememberBeer } from '@/shared/recentBeers'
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

const recentIn = (picker: Awaited<ReturnType<typeof openPicker>>) =>
  within(picker.getByRole('region', { name: 'Récentes' }))

const namesIn = (list: Awaited<ReturnType<typeof openPicker>>) =>
  within(list.getByRole('list'))
    .getAllByRole('button')
    .map((button) => button.getAttribute('aria-label'))

const canAt = (price: number) => ({ name: null, centiliters: 50, alcoholByVolume: 8.6, price })

const compare = () => screen.getByRole('button', { name: 'Comparer' })

const comparison = () => within(screen.getByRole('region', { name: 'Prix comparés' }))

const linesOf = (list: ReturnType<typeof comparison>) =>
  list.getAllByRole('listitem').map(({ textContent }) => textContent)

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
    expect(picker.getByText('Aucune bière à l’horizon', { selector: '[aria-live]' })).toBeVisible()
    expect(picker.getByRole('button', { name: 'Pas dans ma collection' })).toBeVisible()
  })

  it('suggests how to go on while searching a long collection', async () => {
    const drafts = ['Canular Ambrée', 'Canular Blonde'].map((name) => ownedBeer({ id: name, name }))
    stubApi({ 'GET /me/collection': () => Response.json(collectionOf(...MANY, ...drafts)) })
    await openPage()
    const picker = await openPicker()
    await userEvent.type(picker.getByRole('searchbox'), 'can')
    await userEvent.click(picker.getByRole('button', { name: 'Canular, 2 résultats' }))
    expect(picker.getByRole('searchbox')).toHaveValue('Canular')
    expect(namesIn(picker)).toHaveLength(2)
  })

  it('finds again the beers chosen last, without a search', async () => {
    rememberBeer({ centiliters: 50, alcoholByVolume: 8.5 })
    rememberBeer('bobard-39 bottle33')
    rememberBeer('gone bottle33')
    stubApi({ 'GET /me/collection': () => Response.json(collectionOf(...MANY)) })
    await openPage()
    const picker = await openPicker()
    expect(namesIn(recentIn(picker))).toEqual([
      expect.stringMatching(/^Bobard 39, bouteille 33\scl, 5\s%$/),
      expect.stringMatching(/^Bière, 50\scl, 8,5\s%$/),
    ])
    await userEvent.type(picker.getByRole('searchbox'), 'bobard')
    expect(picker.queryByRole('heading', { name: 'Récentes' })).not.toBeInTheDocument()
    await userEvent.clear(picker.getByRole('searchbox'))
    await userEvent.click(recentIn(picker).getByRole('button', { name: /^Bière/ }))
    expect(screen.getByLabelText('Quantité (cl)')).toHaveValue('50')
    expect(screen.getByLabelText('Degré (%)')).toHaveValue('8,5')
    expect(readRecentBeers()[0]).toEqual({ centiliters: 50, alcoholByVolume: 8.5 })
  })

  it('remembers the beer chosen in the collection', async () => {
    stubApi({ 'GET /me/collection': () => Response.json(collectionOf(...MANY)) })
    await openPage()
    const picker = await openPicker()
    expect(picker.queryByRole('heading', { name: 'Récentes' })).not.toBeInTheDocument()
    await userEvent.click(picker.getByRole('button', { name: /^Bobard 7,/ }))
    await userEvent.click(screen.getByRole('button', { name: /^Changer de bière/ }))
    expect(namesIn(recentIn(picker))).toEqual([expect.stringMatching(/^Bobard 7,/)])
  })

  it('does not repeat a collection that fits in the history', async () => {
    rememberBeer('canular can50')
    stubApi({ 'GET /me/collection': () => Response.json(collectionOf(STRONG)) })
    await openPage()
    const picker = await openPicker()
    expect(picker.getAllByRole('button', { name: /^Canular/ })).toHaveLength(1)
    expect(picker.queryByRole('heading')).toHaveTextContent('Quelle bière ?')
  })

  it('takes a recent beer of the collection, which becomes the last one', async () => {
    rememberBeer('bobard-39 bottle33')
    rememberBeer('bobard-7 bottle33')
    stubApi({ 'GET /me/collection': () => Response.json(collectionOf(...MANY)) })
    await openPage()
    const recent = recentIn(await openPicker())
    await userEvent.click(recent.getByRole('button', { name: /^Bobard 39/ }))
    expect(screen.getByRole('button', { name: /^Changer de bière : Bobard 39/ })).toBeVisible()
    expect(readRecentBeers()).toEqual(['bobard-39 bottle33', 'bobard-7 bottle33'])
  })

  it('erases the history', async () => {
    rememberBeer('bobard-39 bottle33')
    stubApi({ 'GET /me/collection': () => Response.json(collectionOf(...MANY)) })
    await openPage()
    const picker = await openPicker()
    await userEvent.click(picker.getByRole('button', { name: 'Effacer les bières récentes' }))
    expect(picker.queryByRole('heading', { name: 'Récentes' })).not.toBeInTheDocument()
    expect(readRecentBeers()).toEqual([])
  })

  it('keeps each price in a line, to compare them', async () => {
    stubApi({ 'GET /me/collection': () => Response.json(collectionOf(STRONG)) })
    await openPage()
    expect(screen.queryByRole('region', { name: 'Prix comparés' })).not.toBeInTheDocument()
    await type('Quantité (cl)', '50')
    await type('Degré (%)', '8,6')
    await type('Prix (€)', '1,30{Enter}')
    expect(linesOf(comparison())).toEqual([
      expect.stringMatching(/^Bière50\scl, 8,6\s%, 1,30\s€0,38\s€l’unité$/),
    ])
    expect(comparison().getByRole('listitem')).toHaveFocus()
    expect(screen.getByLabelText('Quantité (cl)')).toHaveValue('')
    expect(screen.getByLabelText('Prix (€)')).toHaveValue('')
    await userEvent.click((await openPicker()).getByRole('button', { name: /^Canular/ }))
    await type('Prix (€)', '3')
    await userEvent.click(compare())
    expect(linesOf(comparison())).toEqual([
      expect.stringMatching(/^Canular50\scl, 8,5\s%, 3,00\s€0,88\s€l’unité$/),
      expect.stringMatching(/^Bière/),
    ])
    expect(screen.getByRole('button', { name: 'Choisir dans ma collection' })).toBeVisible()
  })

  it('says what is missing before comparing', async () => {
    stubApi({ 'GET /me/collection': () => Response.json(collectionOf()) })
    await openPage()
    await userEvent.click(compare())
    expect(screen.getAllByRole('alert').map(({ textContent }) => textContent)).toEqual([
      'Écris un nombre comme 33.',
      'Écris un degré comme 5,5.',
      'Écris un prix comme 2,50.',
    ])
    expect(readComparedPrices()).toEqual([])
    await type('Quantité (cl)', '50')
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })

  it('offers again a beer typed by hand once its price is compared', async () => {
    stubApi({ 'GET /me/collection': () => Response.json(collectionOf(STRONG)) })
    await openPage()
    await type('Quantité (cl)', '50')
    await type('Degré (%)', '8,6')
    await type('Prix (€)', '1,30')
    await userEvent.click(compare())
    expect(namesIn(recentIn(await openPicker()))).toEqual([
      expect.stringMatching(/^Bière, 50\scl, 8,6\s%$/),
    ])
  })

  it('finds the compared prices again, and erases them one by one or together', async () => {
    keepComparedPrices([1, 2, 3].map((price) => canAt(price)))
    stubApi({ 'GET /me/collection': () => Response.json(collectionOf()) })
    await openPage()
    await userEvent.click(comparison().getByRole('button', { name: /^Enlever Bière à 2,00\s€$/ }))
    expect(readComparedPrices().map(({ price }) => price)).toEqual([1, 3])
    await userEvent.click(
      comparison().getByRole('button', { name: 'Effacer tous les prix comparés' }),
    )
    expect(screen.queryByRole('region', { name: 'Prix comparés' })).not.toBeInTheDocument()
    expect(readComparedPrices()).toEqual([])
  })

  it('folds a long comparison', async () => {
    keepComparedPrices(Array.from({ length: 15 }, (_, price) => canAt(price)))
    stubApi({ 'GET /me/collection': () => Response.json(collectionOf()) })
    await openPage()
    expect(comparison().getAllByRole('listitem')).toHaveLength(10)
    await userEvent.click(comparison().getByRole('button', { name: 'Voir les 5 autres' }))
    expect(comparison().getAllByRole('listitem')).toHaveLength(15)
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
    await userEvent.click(compare())
    expect(readComparedPrices()).toEqual([])
  })

  it('has no accessibility problem', async () => {
    stubApi({ 'GET /me/collection': () => Response.json(collectionOf(STRONG, ...MANY)) })
    rememberBeer('bobard-39 bottle33')
    keepComparedPrices([canAt(1.3)])
    const { container } = await openPage()
    await openPicker()
    expect(await axe(container)).toHaveNoViolations()
    await userEvent.click(screen.getByRole('button', { name: /^Canular/ }))
    await type('Prix (€)', '3')
    expect(await axe(container)).toHaveNoViolations()
  })
})
