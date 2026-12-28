import { act, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { axe } from 'vitest-axe'
import type { WholeEntry } from '@/shared/api/client'
import { ApiError } from '@/shared/api/errors'
import { refusal, stubApi } from '@/shared/test/answers'
import { clickButton } from './clickButton'
import { openAdmin } from './openAdmin'
import { replaceCatalogPhoto } from './photoApi'
import { reviewsWith, wholeEntryWith } from './testReviews'

vi.mock('./photoApi')

const noContent = () => new Response(null, { status: 204 })

const ENTRY = '/admin/beers/canular-cerise'
const SINGLE = '/admin/codes/02000000000909'
const CASE = '/admin/codes/02000000000169'

function correct(entry: WholeEntry = wholeEntryWith(), answers = {}) {
  const requests = stubApi({
    [`GET ${ENTRY}`]: () => Response.json(entry),
    'GET /admin/breweries': () => Response.json([]),
    [`PUT ${ENTRY}`]: noContent,
    [`PUT ${SINGLE}`]: noContent,
    [`PUT ${CASE}`]: noContent,
    [`DELETE ${SINGLE}`]: noContent,
    ...answers,
  })
  const page = openAdmin('/app/admin/beers/canular-cerise')
  const changes = () => requests.filter(({ route }) => !route.startsWith('GET'))
  const reads = () => requests.filter(({ route }) => route === `GET ${ENTRY}`).length
  return { ...page, changes, reads }
}

const codeNamed = async (name: string) => within(await screen.findByRole('listitem', { name }))

describe('EntryPage', () => {
  beforeEach(() => vi.mocked(replaceCatalogPhoto).mockResolvedValue())
  afterEach(() => {
    vi.unstubAllGlobals()
    vi.resetAllMocks()
  })

  it('shows the beer, how many members have it, and its barcodes', async () => {
    const { container } = correct()
    expect(await screen.findByRole('heading', { name: 'Corriger la fiche' })).toBeInTheDocument()
    expect(await screen.findByRole('heading', { name: 'Canular Cerise' })).toBeInTheDocument()
    expect(screen.getByText('9 membres, 2 codes-barres')).toBeInTheDocument()
    expect((await codeNamed('Code 2 000000 000909')).getByLabelText('Format')).toHaveDisplayValue(
      'Bouteille 33 cl',
    )
    expect((await codeNamed('Code 2 000000 000169')).getByLabelText('Format')).toHaveDisplayValue(
      'Pack',
    )
    expect(screen.getByRole('link', { name: 'Fusionner avec une autre' })).toHaveAttribute(
      'href',
      '/app/admin/merge?beer=canular-cerise&name=Canular+Cerise',
    )
    expect(await axe(container)).toHaveNoViolations()
  })

  it('saves the corrected facts, and says so until the next change', async () => {
    const { changes } = correct()
    const strength = await screen.findByLabelText('Degré')
    await userEvent.clear(strength)
    await userEvent.type(strength, '5,5')
    await clickButton('Enregistrer la fiche')
    expect(await screen.findByText('C’est enregistré.')).toBeInTheDocument()
    expect(changes()).toEqual([
      {
        route: `PUT ${ENTRY}`,
        body: {
          name: 'Canular Cerise',
          brand: 'Canular',
          variant: 'Cerise',
          style: 'fruit',
          color: 'red',
          alcoholByVolume: 5.5,
        },
      },
    ])
    await userEvent.type(strength, '1')
    expect(screen.queryByText('C’est enregistré.')).not.toBeInTheDocument()
  })

  it('keeps what I typed during a detour', async () => {
    const { router } = correct(wholeEntryWith(), { 'GET /admin/beers': () => Response.json([]) })
    await userEvent.type(await screen.findByLabelText('Variante'), ' Rouge')
    await act(() => router.navigate('/app/admin/merge?beer=canular-cerise&name=Canular'))
    await act(() => router.navigate(-1))
    expect(await screen.findByLabelText('Variante')).toHaveValue('Cerise Rouge')
  })

  it('says what is missing instead of saving', async () => {
    const { changes } = correct()
    await userEvent.clear(await screen.findByLabelText('Marque'))
    await clickButton('Enregistrer la fiche')
    expect(screen.getByRole('alert')).toHaveTextContent('Il faut une marque')
    expect(changes()).toEqual([])
  })

  it('says when the facts are refused', async () => {
    correct(wholeEntryWith(), { [`PUT ${ENTRY}`]: refusal(500, 'unexpected') })
    await clickButton('Enregistrer la fiche')
    expect(await screen.findByRole('alert')).toHaveTextContent('Ça n’a pas marché')
  })

  it('replaces the photo, then reads the entry again', async () => {
    const { reads } = correct(
      wholeEntryWith({ catalogPhoto: { small: '/small.webp', large: '/large.webp' } }),
    )
    const photo = new File(['photo'], 'canular.webp', { type: 'image/webp' })
    await userEvent.upload(await screen.findByLabelText('Changer la photo'), photo)
    await waitFor(() => expect(reads()).toBe(2))
    expect(vi.mocked(replaceCatalogPhoto).mock.lastCall).toEqual(['canular-cerise', photo])
  })

  it('offers a first photo, and says when it does not work', async () => {
    vi.mocked(replaceCatalogPhoto).mockRejectedValue(new ApiError(400, 'invalidPhoto'))
    correct()
    const photo = new File(['photo'], 'canular.webp', { type: 'image/webp' })
    await userEvent.upload(await screen.findByLabelText('Ajouter une photo'), photo)
    expect(await screen.findByRole('alert')).toHaveTextContent(
      'On ne peut pas utiliser cette photo',
    )
  })

  it('turns a barcode into a pack', async () => {
    const { changes } = correct()
    const code = await codeNamed('Code 2 000000 000909')
    expect(code.queryByRole('button', { name: 'Enregistrer le code' })).not.toBeInTheDocument()
    await userEvent.selectOptions(code.getByLabelText('Format'), 'Pack')
    await userEvent.click(code.getByRole('button', { name: 'Enregistrer le code' }))
    await waitFor(() =>
      expect(changes()).toEqual([
        {
          route: `PUT ${SINGLE}`,
          body: { beer: 'canular-cerise', isPack: true, format: null, volumeCentiliters: null },
        },
      ]),
    )
  })

  it('gives a format to what was taken for a pack', async () => {
    const { changes } = correct()
    const code = await codeNamed('Code 2 000000 000169')
    await userEvent.selectOptions(code.getByLabelText('Format'), 'Bouteille 66 cl')
    await userEvent.click(code.getByRole('button', { name: 'Enregistrer le code' }))
    await waitFor(() =>
      expect(changes()).toEqual([
        {
          route: `PUT ${CASE}`,
          body: {
            beer: 'canular-cerise',
            isPack: false,
            format: 'bottle66',
            volumeCentiliters: 66,
          },
        },
      ]),
    )
  })

  it('leaves the format to be asked at the next scan', async () => {
    const { changes } = correct()
    const code = await codeNamed('Code 2 000000 000909')
    await userEvent.selectOptions(code.getByLabelText('Format'), 'À préciser')
    await userEvent.click(code.getByRole('button', { name: 'Enregistrer le code' }))
    await waitFor(() =>
      expect(changes()[0]?.body).toEqual({
        beer: 'canular-cerise',
        isPack: false,
        format: null,
        volumeCentiliters: null,
      }),
    )
  })

  it('detaches a barcode after a confirmation', async () => {
    const { changes } = correct()
    const code = await codeNamed('Code 2 000000 000909')
    await userEvent.click(code.getByRole('button', { name: 'Détacher le code' }))
    const sheet = within(screen.getByRole('dialog', { name: 'Détacher ce code ?' }))
    expect(changes()).toEqual([])
    await userEvent.click(sheet.getByRole('button', { name: 'Détacher le code' }))
    await waitFor(() => expect(changes()).toEqual([{ route: `DELETE ${SINGLE}`, body: null }]))
  })

  it('deletes the beer after a confirmation, then leaves its page', async () => {
    const { changes, router } = correct(wholeEntryWith(), {
      [`DELETE ${ENTRY}`]: noContent,
      'GET /admin/reviews': () => Response.json(reviewsWith()),
    })
    await clickButton('Supprimer la fiche')
    const sheet = within(screen.getByRole('dialog', { name: 'Supprimer cette fiche ?' }))
    expect(
      sheet.getByText(/9 membres perdront cette bière et leur note. C’est définitif/),
    ).toBeVisible()
    expect(changes()).toEqual([])
    await userEvent.click(sheet.getByRole('button', { name: 'Supprimer la fiche' }))
    await waitFor(() => expect(router.state.location.pathname).toBe('/app/admin/reviews'))
    expect(changes()).toEqual([{ route: `DELETE ${ENTRY}`, body: null }])
  })

  it('keeps the beer when the answer is no, and says when nobody has it', async () => {
    const { changes } = correct(wholeEntryWith({ memberCount: 0 }))
    await clickButton('Supprimer la fiche')
    expect(screen.getByText(/Aucun membre n’a cette bière/)).toBeVisible()
    await clickButton('Garder la fiche')
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(changes()).toEqual([])
  })

  it('stays on the page when the beer could not be deleted', async () => {
    const { router } = correct(wholeEntryWith(), {
      [`DELETE ${ENTRY}`]: refusal(500, 'unexpected'),
    })
    await clickButton('Supprimer la fiche')
    const sheet = within(screen.getByRole('dialog'))
    await userEvent.click(sheet.getByRole('button', { name: 'Supprimer la fiche' }))
    expect(await sheet.findByRole('alert')).toHaveTextContent('Ça n’a pas marché')
    expect(router.state.location.pathname).toBe('/app/admin/beers/canular-cerise')
  })

  it('says when no barcode leads to the beer', async () => {
    correct(wholeEntryWith({ codes: [] }))
    expect(await screen.findByText('Aucun code-barres ne mène à cette fiche.')).toBeInTheDocument()
  })

  it('says when the entry has left the catalog', async () => {
    correct(wholeEntryWith(), { [`GET ${ENTRY}`]: refusal(404, 'unexpected') })
    expect(
      await screen.findByRole('heading', { name: 'Cette bière n’est plus au catalogue' }),
    ).toBeInTheDocument()
  })
})

describe('CatalogPage', () => {
  afterEach(() => vi.unstubAllGlobals())

  it('finds the entry to correct by its name', async () => {
    stubApi({
      'GET /admin/beers': () =>
        Response.json([
          {
            id: 'canular-cerise',
            name: 'Canular Cerise',
            color: 'red',
            memberCount: 9,
            codeCount: 2,
            toCheck: false,
          },
        ]),
    })
    openAdmin('/app/admin/beers')
    expect(await screen.findByRole('heading', { name: 'Corriger une fiche' })).toBeInTheDocument()
    await userEvent.type(screen.getByLabelText('Chercher une fiche'), 'canular')
    expect(await screen.findByRole('link', { name: /Canular Cerise/ })).toHaveAttribute(
      'href',
      '/app/admin/beers/canular-cerise',
    )
  })
})
