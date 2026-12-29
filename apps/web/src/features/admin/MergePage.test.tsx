import { act, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { axe } from 'vitest-axe'
import type { CatalogEntry } from '@/shared/api/client'
import { refusal, stubApi } from '@/shared/test/answers'
import { openAdmin } from './openAdmin'
import { entryWith, reviewsWith } from './testReviews'

const AMBER = entryWith()
const DOUBLE = entryWith({ id: 'factice', name: 'Factice Ambrée', memberCount: 2, codeCount: 1 })
const CHOSEN = '/app/admin/merge?beer=factice&name=Factice+Ambr%C3%A9e'
const BOTH = `${CHOSEN}&other=la-factice-ambree&otherName=La+Factice+Ambr%C3%A9e`

function open(address: string, entries: readonly CatalogEntry[] = [AMBER, DOUBLE], answers = {}) {
  const requests = stubApi({
    'GET /admin/beers': () => Response.json(entries),
    'POST /admin/beers/merge': () => new Response(null, { status: 204 }),
    'GET /admin/reviews': () => Response.json(reviewsWith()),
    ...answers,
  })
  const page = openAdmin(address)
  const merges = () => requests.filter(({ route }) => route === 'POST /admin/beers/merge')
  return { ...page, merges }
}

const search = async (text: string) =>
  userEvent.type(await screen.findByRole('searchbox', { name: 'Chercher une fiche' }), text)

const mergeButton = () => screen.findByRole('button', { name: 'Fusionner les fiches' })

describe('MergePage', () => {
  afterEach(() => vi.unstubAllGlobals())

  it('picks the two beer pages, then merges them', async () => {
    const { merges, router } = open('/app/admin/merge')
    expect(
      await screen.findByRole('heading', { name: 'Fusionner deux fiches' }),
    ).toBeInTheDocument()
    expect(screen.queryByText(/Tape au moins/)).not.toBeInTheDocument()
    await search('f')
    expect(screen.getByText('Tape au moins 2 lettres de son nom.')).toBeInTheDocument()
    await search('actice')
    await userEvent.click(await screen.findByRole('link', { name: /^Factice Ambrée/ }))
    expect(await screen.findByRole('heading', { name: 'Fusionner avec' })).toBeInTheDocument()
    await search('factice')
    await userEvent.click(await screen.findByRole('link', { name: /^La Factice Ambrée/ }))
    await userEvent.click(await mergeButton())
    await waitFor(() => expect(router.state.location.pathname).toBe('/app/admin/reviews'))
    expect(merges().map(({ body }) => body)).toEqual([
      { kept: 'la-factice-ambree', duplicate: 'factice' },
    ])
  })

  it('finds the search again after a detour, and shows the photos', async () => {
    const photo = { small: '/small.webp', large: '/large.webp' }
    const { container, router } = open('/app/admin/merge', [entryWith({ catalogPhoto: photo })])
    await search('factice')
    await userEvent.click(await screen.findByRole('link', { name: /^La Factice Ambrée/ }))
    await screen.findByRole('heading', { name: 'Fusionner avec' })
    await act(() => router.navigate(-1))
    expect(screen.getByRole('searchbox', { name: 'Chercher une fiche' })).toHaveValue('factice')
    expect(await screen.findByRole('link', { name: /^La Factice Ambrée/ })).toBeInTheDocument()
    expect(container.querySelector('image')).toHaveAttribute('href', '/small.webp')
  })

  it('leaves the chosen beer page out of the ones to merge it with', async () => {
    open(CHOSEN)
    await search('factice')
    const link = await screen.findByRole('link', { name: /Factice/ })
    expect(link).toHaveTextContent('La Factice Ambrée5,5 %, 9 membres, 2 codes-barres')
  })

  it('marks the beer pages still to check, which cannot be kept', async () => {
    open('/app/admin/merge', [AMBER, { ...DOUBLE, toCheck: true }])
    await search('factice')
    const rows = await screen.findAllByRole('listitem')
    expect(rows.map((row) => within(row).queryByText('À vérifier') !== null)).toEqual([false, true])
  })

  it('says when no beer page has that name', async () => {
    open('/app/admin/merge', [])
    await search('zzz')
    expect(
      await screen.findByRole('heading', { name: 'Aucune fiche avec ce nom' }),
    ).toBeInTheDocument()
  })

  it('swaps the one to keep', async () => {
    const { merges, container } = open(BOTH)
    expect(await screen.findByText('On garde')).toBeInTheDocument()
    expect(await axe(container)).toHaveNoViolations()
    await userEvent.click(screen.getByRole('button', { name: 'Inverser les deux' }))
    await userEvent.click(await mergeButton())
    await waitFor(() =>
      expect(merges().map(({ body }) => body)).toEqual([
        { kept: 'factice', duplicate: 'la-factice-ambree' },
      ]),
    )
  })

  it('never offers to keep a beer page still to check', async () => {
    open(BOTH, [AMBER, { ...DOUBLE, toCheck: true }])
    await mergeButton()
    expect(screen.queryByRole('button', { name: 'Inverser les deux' })).not.toBeInTheDocument()
  })

  it('shows the strength of both, and says why it cannot merge one without alcohol', async () => {
    const strong = { ...AMBER, alcoholByVolume: 5.5 }
    const free = { ...DOUBLE, alcoholByVolume: 0, alcoholFree: true }
    open(BOTH, [strong, free], {
      'POST /admin/beers/merge': refusal(409, 'onlyOneAlcoholFree'),
    })
    expect(await screen.findByText(/^5,5\s%, 9 membres/)).toBeInTheDocument()
    expect(screen.getByText(/^0\s%, 2 membres/)).toBeInTheDocument()
    await userEvent.click(await mergeButton())
    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Une seule des deux est sans alcool.',
    )
  })

  it('says when one of the two is gone', async () => {
    open(BOTH, [AMBER])
    expect(
      await screen.findByRole('heading', { name: 'Aucune fiche avec ce nom' }),
    ).toBeInTheDocument()
  })

  it('stays on the page when the merge is refused', async () => {
    const { router } = open(BOTH, [AMBER, DOUBLE], {
      'POST /admin/beers/merge': refusal(409, 'beerToCheck'),
    })
    await userEvent.click(await mergeButton())
    expect(await screen.findByRole('alert')).toHaveTextContent('encore à vérifier')
    expect(router.state.location.pathname).toBe('/app/admin/merge')
  })
})
