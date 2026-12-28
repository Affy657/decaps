import { render, screen, within } from '@testing-library/react'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { describe, expect, it } from 'vitest'
import { axe } from 'vitest-axe'
import { alcoholUnitsIn } from '@/shared/domain/alcohol'
import { keepLanguageChoice, type Language } from '@/shared/i18n/languages'
import { loadPageTexts } from '@/shared/i18n/pageTexts'
import { withTexts } from '@/shared/test/withTexts'
import { ToolsPage } from './ToolsPage'

const OFFICIAL_SITES = new Set([
  'www.service-public.gouv.fr',
  'www.securite-routiere.gouv.fr',
  'www.alcool-info-service.fr',
  'www.ameli.fr',
])

async function renderTools(language: Language = 'fr') {
  keepLanguageChoice(language)
  const router = createMemoryRouter([{ path: '/', loader: loadPageTexts, Component: ToolsPage }])
  const view = render(withTexts(<RouterProvider router={router} />, language))
  await screen.findByRole('heading', { level: 1 })
  return view
}

const cardNamed = (name: string) => within(screen.getByRole('region', { name }))

const figuresOf = (name: string) => {
  const card = cardNamed(name)
  const values = card.getAllByRole('definition').map(({ textContent }) => textContent)
  return card.getAllByRole('term').map(({ textContent }, index) => [textContent, values[index]])
}

describe('ToolsPage', () => {
  it('gives the legal limits, the one of a new license included', async () => {
    await renderTools()
    expect(figuresOf('Conduire en France')).toEqual([
      ['Interdit dès', '0,5\u00a0g/L'],
      ['Jeune permis, dès', '0,2\u00a0g/L'],
    ])
  })

  it('never lets a member believe that they can drive', async () => {
    await renderTools()
    expect(cardNamed('Conduire en France').getByText(/Si tu as bu, ne conduis pas/)).toBeVisible()
    expect(cardNamed('Faire baisser son taux').getByText(/décider de conduire/)).toBeVisible()
  })

  it('counts the units of a strong can like the page of a beer does', async () => {
    await renderTools()
    const units = String(alcoholUnitsIn('can50', 8)).replace('.', ',')
    expect(cardNamed('Une unité d’alcool').getByText(/50\scl à 8\s%/)).toHaveTextContent(
      `${units} unités`,
    )
  })

  it.each([
    ['Un ami va mal', 'Appeler le 15', 'tel:15'],
    ['Un ami va mal', 'Appeler le 112', 'tel:112'],
    ['En parler', 'Appeler le 0\u00a0980\u00a0980\u00a0930', 'tel:0980980930'],
  ])('calls for help from "%s" with "%s"', async (card, name, address) => {
    await renderTools()
    expect(cardNamed(card).getByRole('link', { name })).toHaveAttribute('href', address)
  })

  it.each(['fr', 'en'] as const)(
    'gives an official source for every card, in %s',
    async (language) => {
      await renderTools(language)
      const cards = screen.getAllByRole('region')
      expect(cards).toHaveLength(6)
      for (const card of cards) {
        const sources = within(card).getAllByRole<HTMLAnchorElement>('link', { name: /^Source/ })
        expect(sources.map(({ hostname }) => OFFICIAL_SITES.has(hostname))).not.toContain(false)
      }
    },
  )

  it('says when the figures were checked', async () => {
    await renderTools()
    expect(screen.getByText('Chiffres vérifiés le 25 décembre 2026.')).toBeVisible()
  })

  it('has no accessibility problem', async () => {
    const { container } = await renderTools()
    expect(await axe(container)).toHaveNoViolations()
  })
})
