import { act, fireEvent, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { axe } from 'vitest-axe'
import { collectionOf, ownedBeer } from '@/features/collection/testBeers'
import { keepDrinkLog, readDrinkLog, type DrunkBeer } from '@/shared/drinkLog'
import type { Language } from '@/shared/i18n/languages'
import { stubApi } from '@/shared/test/answers'
import { BloodAlcoholPage } from './BloodAlcoholPage'
import { openTool } from './openTool'

const NOW = new Date('2026-12-28T22:00:00').getTime()
const HOUR_MS = 3_600_000

const beer = (hoursAgo: number, facts: Partial<DrunkBeer> = {}): DrunkBeer => ({
  name: 'Postiche',
  centiliters: 50,
  alcoholByVolume: 5,
  drunkAt: NOW - hoursAgo * HOUR_MS,
  ...facts,
})

const openPage = (language?: Language) => openTool(BloodAlcoholPage, language)

const estimate = () => screen.getByRole('status')

const sheet = () => within(screen.getByRole('dialog', { name: 'Ajouter ce que j’ai bu' }))

async function openSheet() {
  await userEvent.click(screen.getByRole('button', { name: 'Ajouter ce que j’ai bu' }))
  return sheet()
}

describe('BloodAlcoholPage', () => {
  beforeEach(() => {
    vi.useFakeTimers({ now: NOW, toFake: ['Date', 'setInterval', 'clearInterval'] })
    stubApi({ 'GET /me/collection': () => Response.json(collectionOf(ownedBeer())) })
  })

  afterEach(() => {
    vi.useRealTimers()
    vi.unstubAllGlobals()
    localStorage.clear()
  })

  it('waits for a weight and a beer, and already says not to drive', async () => {
    await openPage()
    expect(estimate()).toHaveTextContent('Indique ton poids et ce que tu as bu')
    expect(screen.getByText(/Si tu as bu, ne conduis pas/)).toBeVisible()
  })

  it('estimates a range from a beer of the collection, and keeps it on the phone', async () => {
    await openPage()
    await userEvent.type(screen.getByLabelText('Ton poids (kg)'), '70')
    const form = await openSheet()
    await userEvent.selectOptions(await form.findByLabelText('Bière'), 'Postiche, bouteille 33 cl')
    expect(form.getByLabelText('Heure')).toHaveValue('22:00')
    fireEvent.change(form.getByLabelText('Heure'), { target: { value: '23:30' } })
    await userEvent.click(form.getByRole('button', { name: 'Ajouter' }))
    const kept = {
      name: 'Postiche',
      centiliters: 33,
      alcoholByVolume: 5,
      drunkAt: new Date('2026-12-27T23:30:00').getTime(),
    }
    expect(readDrinkLog()).toEqual({ weight: 70, drinks: [kept] })
    expect(await screen.findByText(/Hier à 23:30, 33 cl à 5 %/)).toBeVisible()
    expect(estimate()).toHaveTextContent('Jusqu’à 0,1 g/L')
  })

  it('writes down a beer that is not in the collection', async () => {
    keepDrinkLog({ weight: 70, drinks: [] })
    await openPage()
    const form = await openSheet()
    await userEvent.click(form.getByRole('button', { name: 'Ajouter' }))
    expect(form.getAllByRole('alert').map(({ textContent }) => textContent)).toEqual([
      'Écris un nombre comme 33.',
      'Écris un degré comme 5,5.',
    ])
    await userEvent.type(form.getByLabelText('Quantité (cl)'), '50')
    await userEvent.type(form.getByLabelText('Degré (%)'), '5')
    fireEvent.change(form.getByLabelText('Heure'), { target: { value: '' } })
    await userEvent.click(form.getByRole('button', { name: 'Ajouter' }))
    expect(form.getByRole('alert')).toHaveTextContent('Choisis l’heure.')
    fireEvent.change(form.getByLabelText('Heure'), { target: { value: '22:00' } })
    await userEvent.click(form.getByRole('button', { name: 'Ajouter' }))
    await waitFor(() => expect(estimate()).toHaveTextContent('Entre 0,4 et 0,6 g/L'))
    expect(estimate()).toHaveTextContent('peut encore monter')
    expect(screen.getByRole('button', { name: 'Enlever Bière' })).toBeVisible()
  })

  it('goes down while the page stays open', async () => {
    keepDrinkLog({ weight: 70, drinks: [beer(0)] })
    await openPage()
    act(() => {
      vi.advanceTimersByTime(2 * HOUR_MS)
    })
    expect(estimate()).toHaveTextContent('Entre 0,1 et 0,4 g/L')
    expect(estimate()).not.toHaveTextContent('peut encore monter')
  })

  it('takes a beer back', async () => {
    keepDrinkLog({ weight: 70, drinks: [beer(0), beer(1, { name: 'Canular' })] })
    await openPage()
    await userEvent.click(screen.getByRole('button', { name: 'Enlever Canular' }))
    expect(readDrinkLog().drinks).toEqual([beer(0)])
    expect(estimate()).toHaveTextContent('Entre 0,4 et 0,6 g/L')
  })

  it('refuses an impossible weight once it is typed', async () => {
    keepDrinkLog({ weight: 70, drinks: [beer(0)] })
    await openPage()
    const weight = screen.getByLabelText('Ton poids (kg)')
    expect(weight).toHaveValue('70')
    await userEvent.clear(weight)
    await userEvent.type(weight, '7')
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
    await userEvent.tab()
    expect(screen.getByRole('alert')).toHaveTextContent('Écris un poids entre 30 et 250.')
    expect(estimate()).toHaveTextContent('Indique ton poids')
  })

  it('calls for help instead of showing a figure to beat', async () => {
    const drinks = [beer(0), beer(0), beer(0), beer(0), beer(0), beer(0)]
    keepDrinkLog({ weight: 70, drinks })
    await openPage()
    expect(estimate()).toHaveTextContent('Peut dépasser 3 g/L')
    expect(screen.getByRole('link', { name: 'Appeler le 15' })).toHaveAttribute('href', 'tel:15')
  })

  it('stops at twenty beers', async () => {
    keepDrinkLog({ weight: 70, drinks: Array.from({ length: 20 }, (_, place) => beer(place)) })
    await openPage('en')
    expect(screen.queryByRole('button', { name: 'Add what I drank' })).not.toBeInTheDocument()
    expect(screen.getByText(/20 beers at most/)).toBeVisible()
  })

  it('shows its formula and its sources', async () => {
    await openPage()
    const formula = within(screen.getByRole('region', { name: 'La formule' }))
    expect(formula.getByRole('link', { name: 'Source : Inserm' })).toBeVisible()
    expect(formula.getByRole('link', { name: 'Source : Sécurité routière' })).toBeVisible()
  })

  it('has no accessibility problem', async () => {
    keepDrinkLog({ weight: 70, drinks: [beer(0)] })
    const { container } = await openPage()
    await openSheet()
    vi.useRealTimers()
    expect(await axe(container)).toHaveNoViolations()
  })
})
