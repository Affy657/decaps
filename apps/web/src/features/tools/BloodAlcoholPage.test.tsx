import { act, fireEvent, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { axe } from 'vitest-axe'
import { collectionOf, ownedBeer } from '@/features/collection/testBeers'
import { keepDrinkLog, readDrinkLog, type DrunkBeer } from '@/shared/drinkLog'
import type { Language } from '@/shared/i18n/languages'
import { readRecentBeers, rememberBeer } from '@/shared/recentBeers'
import { stubApi } from '@/shared/test/answers'
import { BloodAlcoholPage } from './BloodAlcoholPage'
import { openTool } from './openTool'

const NOW = new Date('2026-12-28T22:00:00').getTime()
const HOUR_MS = 3_600_000

const beer = (hoursAgo: number, facts: Partial<DrunkBeer> = {}): DrunkBeer => ({
  name: 'Postiche',
  choice: 'postiche bottle33',
  centiliters: 50,
  alcoholByVolume: 5,
  drunkAt: NOW - hoursAgo * HOUR_MS,
  ...facts,
})

const openPage = (language?: Language) => openTool(BloodAlcoholPage, language)

const estimate = () => screen.getByRole('status')

const dialog = (name: string) => within(screen.getByRole('dialog', { name }))

const form = () => dialog('Ajouter ce que j’ai bu')

async function openPicker() {
  await screen.findByRole('button', { name: 'Ajouter ce que j’ai bu' })
  await userEvent.click(screen.getByRole('button', { name: 'Ajouter ce que j’ai bu' }))
  return dialog('Quelle bière ?')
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

  it('says what is missing, one step after the other, and already not to drive', async () => {
    await openPage()
    expect(estimate()).toHaveTextContent('Écris ton poids, puis ajoute ce que tu as bu.')
    expect(screen.getByText(/Si tu as bu, ne conduis pas/)).toBeVisible()
    await userEvent.type(screen.getByLabelText('Ton poids (kg)'), '70')
    expect(estimate()).toHaveTextContent('Ajoute maintenant ce que tu as bu.')
  })

  it('asks for the weight when only the beer is there', async () => {
    keepDrinkLog({ weight: null, drinks: [beer(0)] })
    await openPage()
    expect(estimate()).toHaveTextContent('Il manque ton poids.')
  })

  it('estimates a range from a beer of the collection, and keeps it on the phone', async () => {
    await openPage()
    await userEvent.type(screen.getByLabelText('Ton poids (kg)'), '70')
    const picker = await openPicker()
    await userEvent.click(
      picker.getByRole('button', { name: /^Postiche, bouteille 33\scl, 5\s%$/ }),
    )
    expect(form().getByRole('button', { name: /^Changer de bière/ })).toHaveFocus()
    expect(form().getByLabelText('Heure')).toHaveValue('22:00')
    fireEvent.change(form().getByLabelText('Heure'), { target: { value: '23:30' } })
    await userEvent.click(form().getByRole('button', { name: 'Ajouter' }))
    const kept = {
      name: 'Postiche',
      choice: 'postiche bottle33',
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
    const picker = await openPicker()
    await userEvent.click(picker.getByRole('button', { name: 'Pas dans ma collection' }))
    await userEvent.click(form().getByRole('button', { name: 'Ajouter' }))
    expect(
      form()
        .getAllByRole('alert')
        .map(({ textContent }) => textContent),
    ).toEqual(['Écris un nombre comme 33.', 'Écris un degré comme 5,5.'])
    await userEvent.click(form().getByRole('button', { name: '50 cl' }))
    await userEvent.type(form().getByLabelText('Degré (%)'), '5')
    fireEvent.change(form().getByLabelText('Heure'), { target: { value: '' } })
    await userEvent.click(form().getByRole('button', { name: 'Ajouter' }))
    expect(form().getByRole('alert')).toHaveTextContent('Choisis l’heure.')
    await userEvent.click(form().getByRole('button', { name: 'Maintenant' }))
    await userEvent.click(form().getByRole('button', { name: 'Ajouter' }))
    await waitFor(() => expect(estimate()).toHaveTextContent('0,4 à 0,6 g/L'))
    expect(estimate()).toHaveTextContent('peut encore monter')
    expect(screen.getByRole('button', { name: 'Enlever Bière' })).toBeVisible()
  })

  it('finds again a beer typed by hand, even without a collection', async () => {
    stubApi({ 'GET /me/collection': () => Response.json(collectionOf()) })
    await openPage()
    await userEvent.click(screen.getByRole('button', { name: 'Ajouter ce que j’ai bu' }))
    await userEvent.click(form().getByRole('button', { name: '50 cl' }))
    await userEvent.type(form().getByLabelText('Degré (%)'), '8')
    expect(readRecentBeers()).toEqual([])
    await userEvent.click(form().getByRole('button', { name: 'Ajouter' }))
    const picker = await openPicker()
    expect(picker.queryByText('Aucune bière à l’horizon')).not.toBeInTheDocument()
    await userEvent.click(picker.getByRole('button', { name: /^Bière, 50\scl, 8\s%$/ }))
    expect(form().getByLabelText('Quantité (cl)')).toHaveValue('50')
    expect(form().getByLabelText('Degré (%)')).toHaveValue('8')
  })

  it('remembers a beer of the collection once, and not the amount changed after', async () => {
    rememberBeer('postiche bottle33')
    await openPage()
    const picker = await openPicker()
    await userEvent.click(picker.getByRole('button', { name: /^Postiche/ }))
    await userEvent.type(form().getByLabelText('Quantité (cl)'), '0')
    await userEvent.click(form().getByRole('button', { name: 'Ajouter' }))
    expect(readRecentBeers()).toEqual(['postiche bottle33'])
  })

  it('sets a time that is over with one touch', async () => {
    await openPage()
    await userEvent.click((await openPicker()).getByRole('button', { name: /^Postiche/ }))
    await userEvent.click(form().getByRole('button', { name: 'Il y a 2\u00a0h' }))
    expect(form().getByLabelText('Heure')).toHaveValue('20:00')
    expect(form().getByRole('button', { name: 'Il y a 2\u00a0h' })).toHaveAttribute(
      'aria-pressed',
      'true',
    )
  })

  it('goes straight to the figures without a collection', async () => {
    stubApi({ 'GET /me/collection': () => Response.json(collectionOf()) })
    await openPage()
    await userEvent.click(screen.getByRole('button', { name: 'Ajouter ce que j’ai bu' }))
    expect(form().getByLabelText('Quantité (cl)')).toBeVisible()
  })

  it('goes down while the page stays open', async () => {
    keepDrinkLog({ weight: 70, drinks: [beer(0)] })
    await openPage()
    await vi.waitFor(() => expect(vi.getTimerCount()).toBeGreaterThan(0))
    act(() => {
      vi.advanceTimersByTime(2 * HOUR_MS)
    })
    expect(estimate()).toHaveTextContent('0,1 à 0,4 g/L')
    expect(estimate()).not.toHaveTextContent('peut encore monter')
  })

  it('does not place a beer drunk just after midnight on the next day', async () => {
    vi.setSystemTime(new Date('2026-12-31T23:59:40'))
    keepDrinkLog({ weight: 70, drinks: [beer(0, { drunkAt: Date.now() + 40_000 })] })
    await openPage()
    expect(await screen.findByText(/0:00, 50 cl/)).not.toHaveTextContent('Demain')
  })

  it('takes a beer back', async () => {
    keepDrinkLog({ weight: 70, drinks: [beer(0), beer(1, { name: 'Canular' })] })
    await openPage()
    await userEvent.click(screen.getByRole('button', { name: 'Enlever Canular' }))
    expect(readDrinkLog().drinks).toEqual([beer(0)])
    expect(estimate()).toHaveTextContent('0,4 à 0,6 g/L')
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
    expect(estimate()).toHaveTextContent('Il manque ton poids.')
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

  it('keeps its formula, its sources and what it stores behind the information button', async () => {
    await openPage()
    expect(screen.queryByText(/restent sur ton téléphone/)).not.toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Comprendre l’estimation' }))
    const method = dialog('Comprendre l’estimation')
    expect(method.getByText('Une heure enlève')).toBeVisible()
    expect(method.getByRole('link', { name: 'Source : Inserm' })).toBeVisible()
    expect(method.getByRole('link', { name: 'Source : Sécurité routière' })).toBeVisible()
    expect(method.getByText(/restent sur ton téléphone/)).toBeVisible()
    await userEvent.click(method.getByRole('button', { name: 'Fermer' }))
    expect(screen.queryByText(/restent sur ton téléphone/)).not.toBeInTheDocument()
  })

  it('has no accessibility problem', async () => {
    keepDrinkLog({ weight: 70, drinks: [beer(0), beer(1, { name: null, choice: null })] })
    const { container } = await openPage()
    const picker = await openPicker()
    await userEvent.click(picker.getByRole('button', { name: /^Postiche/ }))
    vi.useRealTimers()
    expect(await axe(container)).toHaveNoViolations()
  })
})
