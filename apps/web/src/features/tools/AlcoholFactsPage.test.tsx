import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { axe } from 'vitest-axe'
import { alcoholUnitsIn } from '@/shared/domain/alcohol'
import type { Language } from '@/shared/i18n/languages'
import { openTool } from './openTool'
import { AlcoholFactsPage } from './AlcoholFactsPage'

const OFFICIAL_SITES = new Set([
  'www.service-public.gouv.fr',
  'www.securite-routiere.gouv.fr',
  'www.alcool-info-service.fr',
  'www.ameli.fr',
])

const renderTools = (language?: Language) => openTool(AlcoholFactsPage, language)

const factButtons = () => screen.getAllByRole('button', { name: /\S/ }).slice(1)

async function openFact(name: string) {
  await userEvent.click(screen.getByRole('button', { name: new RegExp(`^${name}`) }))
  return within(screen.getByRole('dialog', { name }))
}

const figuresOf = async (name: string) => {
  const card = await openFact(name)
  const values = card.getAllByRole('definition').map(({ textContent }) => textContent)
  return card.getAllByRole('term').map(({ textContent }, index) => [textContent, values[index]])
}

describe('AlcoholFactsPage', () => {
  it('gives the legal limits, the one of a new license included', async () => {
    await renderTools()
    expect(await figuresOf('Conduire en France')).toEqual([
      ['Interdit dès', '0,5\u00a0g/L'],
      ['Jeune permis, dès', '0,2\u00a0g/L'],
    ])
  })

  it('never lets a member believe that they can drive', async () => {
    await renderTools()
    const driving = await openFact('Conduire en France')
    expect(driving.getByText(/Si tu as bu, ne conduis pas/)).toBeVisible()
    await userEvent.click(driving.getByRole('button', { name: 'Fermer' }))
    const soberingUp = await openFact('Faire baisser son taux')
    expect(soberingUp.getByText(/décider de conduire/)).toBeVisible()
  })

  it('counts the units of a strong can like the page of a beer does', async () => {
    await renderTools()
    const units = String(alcoholUnitsIn('can50', 8)).replace('.', ',')
    const unit = await openFact('Une unité d’alcool')
    expect(unit.getByText(/50\scl à 8\s%/)).toHaveTextContent(`${units} unités`)
  })

  it.each([
    ['Un ami va mal', 'Appeler le 15', 'tel:15'],
    ['Un ami va mal', 'Appeler le 112', 'tel:112'],
    ['En parler', 'Appeler le 0\u00a0980\u00a0980\u00a0930', 'tel:0980980930'],
  ])('calls for help from "%s" with "%s"', async (card, name, address) => {
    await renderTools()
    expect((await openFact(card)).getByRole('link', { name })).toHaveAttribute('href', address)
  })

  it('gives the key figure of a fact before it is opened', async () => {
    await renderTools()
    expect(screen.getByRole('button', { name: /^Conduire en France/ })).toHaveTextContent(
      'Interdit dès 0,5 g/L',
    )
    expect(screen.queryByText(/ne conduis pas/)).not.toBeInTheDocument()
  })

  it.each(['fr', 'en'] as const)('opens six facts, in %s', async (language) => {
    await renderTools(language)
    expect(factButtons()).toHaveLength(6)
  })

  it.each(
    (['fr', 'en'] as const).flatMap((language) =>
      [0, 1, 2, 3, 4, 5].map((place) => [language, place] as const),
    ),
  )('gives an official source for every fact, in %s, at place %i', async (language, place) => {
    await renderTools(language)
    const fact = factButtons()[place]
    if (fact !== undefined) await userEvent.click(fact)
    const sources = within(screen.getByRole('dialog')).getAllByRole<HTMLAnchorElement>('link', {
      name: /^Source/,
    })
    expect(sources.map(({ hostname }) => OFFICIAL_SITES.has(hostname))).not.toContain(false)
  })

  it('says when the figures were checked', async () => {
    await renderTools()
    expect(screen.getByText('Chiffres vérifiés le 25 décembre 2026.')).toBeVisible()
  })

  it('has no accessibility problem', async () => {
    const { container } = await renderTools()
    await openFact('Un ami va mal')
    expect(await axe(container)).toHaveNoViolations()
  })
})
