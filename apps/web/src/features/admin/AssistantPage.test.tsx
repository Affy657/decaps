import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { axe } from 'vitest-axe'
import type { Assistant } from '@/shared/api/client'
import { PATHS } from '@/shared/paths'
import { refusal, stubApi } from '@/shared/test/answers'
import { clickButton } from './clickButton'
import { openAdmin } from './openAdmin'
import { assistantWith, factWith, repairWith } from './testReviews'

const done = () => new Response(null, { status: 204 })

function openPage(latest: Assistant[], answers: Parameters<typeof stubApi>[0] = {}) {
  let visits = 0
  const requests = stubApi({
    'GET /admin/assistant': () => {
      const shown = latest[Math.min(visits, latest.length - 1)]
      visits += 1
      return Response.json(shown)
    },
    ...answers,
  })
  return { requests, ...openAdmin(PATHS.assistant) }
}

const factRow = async (name: string) => {
  const row = (await screen.findByText(name)).closest('li')
  if (row === null) throw new Error(`No row for ${name}`)
  return within(row)
}

const inSheet = (name: string) =>
  userEvent.click(within(screen.getByRole('dialog')).getByRole('button', { name }))

describe('AssistantPage', () => {
  afterEach(() => vi.unstubAllGlobals())

  it('gives the address to paste while Claude is not connected', async () => {
    const { container } = openPage([assistantWith({ access: null, facts: [] })])
    expect(await screen.findByText('Claude n’est pas connecté')).toBeInTheDocument()
    expect(screen.getByText('https://decaps.example/api/mcp')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Copier l’adresse' })).toBeInTheDocument()
    expect(screen.getByText('Claude n’a encore rien écrit.')).toBeInTheDocument()
    expect(await axe(container)).toHaveNoViolations()
  })

  it('says until when Claude is connected, and closes its access', async () => {
    const { requests } = openPage([assistantWith(), assistantWith({ access: null })], {
      'DELETE /admin/assistant': done,
    })
    expect(await screen.findByText(/^Connecté jusqu’au 27 janvier/)).toBeInTheDocument()
    expect(screen.getByText('Dernière visite : aujourd’hui')).toBeInTheDocument()
    await clickButton('Déconnecter Claude')
    await inSheet('Déconnecter Claude')
    expect(await screen.findByText('Claude n’est pas connecté')).toBeInTheDocument()
    expect(requests.map(({ route }) => route)).toContain('DELETE /admin/assistant')
  })

  it('shows each fact with its page and its source', async () => {
    const { container } = openPage([
      assistantWith({
        facts: [
          factWith(),
          factWith({
            id: 'strength',
            beerId: 'canular',
            breweryId: null,
            entryName: 'Canular',
            field: 'alcoholByVolume',
            value: '5.5',
          }),
          factWith({
            id: 'story',
            entryName: 'Brasserie Postiche',
            field: 'story',
            value: '',
            story: { french: 'Née dans une grange.', english: 'Born in a barn.' },
          }),
        ],
      }),
    ])
    const city = await factRow('Brasserie de la Factice')
    expect(city.getByText('Ville : Faussebourg')).toBeInTheDocument()
    expect(city.getByText('Aujourd’hui')).toBeInTheDocument()
    expect(city.getByRole('link', { name: /Factice/ })).toHaveAttribute(
      'href',
      '/app/admin/breweries/factice',
    )
    const source = city.getByRole('link', { name: 'Voir la source : factice.example' })
    expect(source).toHaveAttribute('href', 'https://www.factice.example/histoire')
    expect(source).toHaveAttribute('target', '_blank')
    const strength = await factRow('Canular')
    expect(strength.getByText(/^Degré : 5,5/)).toBeInTheDocument()
    expect(strength.getByRole('link', { name: /Canular/ })).toHaveAttribute(
      'href',
      '/app/admin/beers/canular',
    )
    expect(screen.getByText('Histoire : Née dans une grange.')).toBeInTheDocument()
    expect(await axe(container)).toHaveNoViolations()
  })

  it('shows each correction, with the page of the beer while it exists', async () => {
    const { container } = openPage([
      assistantWith({
        repairs: [
          repairWith({ codes: ['02000000000039', '02000000000046'] }),
          repairWith({
            id: 'replaced',
            kind: 'codeReplaced',
            beerName: 'Canular',
            codes: ['02000000000015'],
            before: '02000000000022',
          }),
          repairWith({
            id: 'moved',
            kind: 'codeMoved',
            beerId: null,
            beerName: 'Postiche',
            codes: ['02000000000015'],
          }),
          repairWith({
            id: 'approved',
            kind: 'additionApproved',
            beerName: 'Fariboles',
            codes: ['02000000000022'],
            before: 'Fariboles',
          }),
          repairWith({
            id: 'renamed',
            kind: 'additionApproved',
            beerName: 'Balivernes',
            codes: ['02000000000053'],
            before: 'Balivern',
          }),
          repairWith({
            id: 'corrected',
            kind: 'extraCorrected',
            beerId: null,
            beerName: 'Turbo Mouette',
            codes: ['02000000000060'],
            before: 'Turbo Mouete',
          }),
          repairWith({
            id: 'resized',
            kind: 'extraCorrected',
            beerId: null,
            beerName: 'Pschitt Fantôme',
            codes: ['02000000000077'],
            before: 'Pschitt Fantôme',
          }),
        ],
        repairCount: 60,
      }),
    ])
    const merged = await factRow('Bobard Ambrée')
    expect(
      merged.getByText('Fusionnée avec Bobard ambre, code 2 000000 000039, code 2 000000 000046'),
    ).toBeInTheDocument()
    expect(merged.getByText('Aujourd’hui')).toBeInTheDocument()
    expect(merged.getByRole('link')).toHaveAttribute('href', '/app/admin/beers/bobard')
    const replaced = await factRow('Canular')
    expect(
      replaced.getByText('Code 2 000000 000015 à la place de 2 000000 000022'),
    ).toBeInTheDocument()
    const moved = await factRow('Postiche')
    expect(moved.getByText('Code 2 000000 000015, déplacé depuis Bobard ambre')).toBeInTheDocument()
    expect(moved.queryByRole('link')).not.toBeInTheDocument()
    const approved = await factRow('Fariboles')
    expect(approved.getByText('Validée avec le code 2 000000 000022')).toBeInTheDocument()
    const renamed = await factRow('Balivernes')
    expect(
      renamed.getByText('Validée avec le code 2 000000 000053. Avant : Balivern'),
    ).toBeInTheDocument()
    const corrected = await factRow('Turbo Mouette')
    expect(corrected.getByText('Canette corrigée. Avant : Turbo Mouete')).toBeInTheDocument()
    const resized = await factRow('Pschitt Fantôme')
    expect(resized.getByText('Canette corrigée : le format')).toBeInTheDocument()
    expect(screen.getByText('Les 7 premières sur 60')).toBeInTheDocument()
    expect(await axe(container)).toHaveNoViolations()
  })

  it('reads the older corrections, with the code that the other beer had', async () => {
    const repairs = [
      repairWith(),
      repairWith({ id: 'one', beerName: 'Canular', codes: ['02000000000015'] }),
    ]
    openPage([
      assistantWith({ repairs: repairs.slice(0, 1), repairCount: 2 }),
      assistantWith({ repairs }),
    ])
    const plain = await factRow('Bobard Ambrée')
    expect(plain.getByText('Fusionnée avec Bobard ambre')).toBeInTheDocument()
    await clickButton('Voir la suivante')
    const withCode = await factRow('Canular')
    expect(
      withCode.getByText('Fusionnée avec Bobard ambre, code 2 000000 000015'),
    ).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Voir la suivante' })).not.toBeInTheDocument()
  })

  it('leaves the corrections out until there is one', async () => {
    openPage([assistantWith()])
    expect(await screen.findByText('Ce que Claude a écrit')).toBeInTheDocument()
    expect(screen.queryByText('Ce que Claude a corrigé')).not.toBeInTheDocument()
  })

  it('says that a brewery left the catalog', async () => {
    openPage([assistantWith({ facts: [factWith({ field: 'brewery', value: null })] })])
    expect(await screen.findByText('Brasserie : retirée du catalogue')).toBeInTheDocument()
  })

  it('takes a fact back, then marks it', async () => {
    openPage([assistantWith(), assistantWith({ facts: [factWith({ isUndone: true })] })], {
      'DELETE /admin/assistant/facts/fact-1': done,
    })
    await clickButton('Retirer')
    expect(screen.getByRole('dialog')).toHaveTextContent('La case redevient vide')
    await inSheet('Retirer')
    expect(await screen.findByText('Retirée')).toBeInTheDocument()
    await waitFor(() =>
      expect(screen.queryByRole('button', { name: 'Retirer' })).not.toBeInTheDocument(),
    )
  })

  it.each([
    ['factChangedSince', 'La fiche a changé depuis. Corrige-la à la main.'],
    ['breweryInUse', 'Cette brasserie sert déjà à une fiche. Retire-la d’abord de cette fiche.'],
  ])('says why a brewery stays, for %s', async (code, text) => {
    openPage([assistantWith({ facts: [factWith({ field: 'name', value: 'Factice' })] })], {
      'DELETE /admin/assistant/facts/fact-1': refusal(409, code),
    })
    await clickButton('Retirer')
    expect(screen.getByRole('dialog')).toHaveTextContent('Retirer cette brasserie ?')
    await inSheet('Retirer')
    expect(await screen.findByRole('alert')).toHaveTextContent(text)
  })

  it('takes a beer that Claude added out of the catalog, unless it is used', async () => {
    const added = { beerId: 'bobard', breweryId: null, entryName: 'Bobard Ambrée' }
    openPage([assistantWith({ facts: [factWith({ ...added, field: 'name', value: 'Bobard' })] })], {
      'DELETE /admin/assistant/facts/fact-1': refusal(409, 'beerInUse'),
    })
    await clickButton('Retirer')
    expect(screen.getByRole('dialog')).toHaveTextContent('Retirer cette bière ?')
    await inSheet('Retirer')
    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Cette bière sert déjà dans l’appli. Supprime-la depuis sa fiche.',
    )
  })

  it('reads the older facts page by page, and finds a page by its name', async () => {
    const facts = Array.from({ length: 120 }, (_, place) =>
      factWith({ id: `fact-${place}`, entryName: `Brasserie ${place}` }),
    )
    const { requests } = openPage([
      assistantWith({ facts: facts.slice(0, 100), factCount: 120 }),
      assistantWith({ facts }),
    ])
    expect(await screen.findByText('Les 100 premières sur 120')).toBeInTheDocument()
    await clickButton('Voir les 20 suivantes')
    expect(await screen.findByText('Brasserie 119')).toBeInTheDocument()
    expect(screen.queryByText(/premières sur/)).not.toBeInTheDocument()
    expect(requests).toHaveLength(2)
    await userEvent.type(screen.getByRole('searchbox', { name: 'Chercher une fiche' }), '42')
    await waitFor(() => expect(screen.queryByText('Brasserie 7')).not.toBeInTheDocument())
    expect(screen.getByText('Brasserie 42')).toBeInTheDocument()
  })
})
