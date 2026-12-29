import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { axe } from 'vitest-axe'
import { refusal, stubApi } from '@/shared/test/answers'
import { clickButton } from './clickButton'
import { openAdmin } from './openAdmin'
import { wholeEntryWith } from './testReviews'

const NEW = '/app/admin/beers/new'
const SPLIT = `${NEW}?code=02000000000909&beer=canular-cerise&name=Canular+Cerise`
const NEW_ID = '11111111-1111-4111-8111-111111111111'
const MOVE = 'PUT /admin/codes/02000000000909/beer'
const GRIOTTE = {
  name: 'Canular Griotte',
  brand: 'Canular',
  variant: 'Griotte',
  style: null,
  color: 'red',
  alcoholByVolume: 4.5,
}

const noContent = () => new Response(null, { status: 204 })

function open(address: string, answers = {}) {
  vi.spyOn(crypto, 'randomUUID').mockReturnValue(NEW_ID)
  const requests = stubApi({
    'GET /admin/beers/canular-cerise': () => Response.json(wholeEntryWith()),
    [`GET /admin/beers/${NEW_ID}`]: () =>
      Response.json(wholeEntryWith({ id: NEW_ID, name: 'Canular Griotte' })),
    'GET /admin/breweries': () => Response.json([]),
    'POST /admin/beers': noContent,
    [MOVE]: noContent,
    ...answers,
  })
  const changes = () => requests.filter(({ route }) => !route.startsWith('GET'))
  return { ...openAdmin(address), changes }
}

async function describeGriotte() {
  await userEvent.type(await screen.findByLabelText('Variante'), 'Griotte')
  await userEvent.type(screen.getByLabelText('Degré'), '4,5')
  await userEvent.click(screen.getByRole('radio', { name: 'Rouge' }))
}

describe('NewEntryPage', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
    vi.restoreAllMocks()
  })

  it('creates a beer without a code, then opens its page', async () => {
    const { changes, container, router } = open(NEW)
    expect(await screen.findByRole('heading', { name: 'Ajouter une bière' })).toBeInTheDocument()
    expect(await axe(container)).toHaveNoViolations()
    await userEvent.type(screen.getByLabelText('Marque'), 'Canular')
    await describeGriotte()
    expect(screen.queryByLabelText('Format')).not.toBeInTheDocument()
    await clickButton('Créer la fiche')
    await waitFor(() => expect(router.state.location.pathname).toBe(`/app/admin/beers/${NEW_ID}`))
    expect(changes()).toEqual([
      { route: 'POST /admin/beers', body: { id: NEW_ID, beer: GRIOTTE, code: null } },
    ])
  })

  it('gives the new beer its code and its format', async () => {
    const { changes } = open(NEW)
    await userEvent.type(await screen.findByLabelText('Marque'), 'Canular')
    await describeGriotte()
    await userEvent.type(screen.getByLabelText('Code-barres'), '2000000000015')
    await userEvent.selectOptions(screen.getByLabelText('Format'), 'Canette 50 cl')
    await clickButton('Créer la fiche')
    await waitFor(() => expect(changes()).toHaveLength(1))
    expect(changes()[0]?.body).toEqual({
      id: NEW_ID,
      beer: GRIOTTE,
      code: { gtin: '02000000000015', format: 'can50', volumeCentiliters: 50 },
    })
  })

  it('says what is missing, and sends nothing', async () => {
    const { changes } = open(NEW)
    await userEvent.type(await screen.findByLabelText('Code-barres'), '2000000000016')
    await clickButton('Créer la fiche')
    const problems = screen.getAllByRole('alert').map(({ textContent }) => textContent)
    expect(problems).toEqual([
      'Ce code-barres n’est pas valide.',
      expect.stringContaining('Il faut une marque'),
    ])
    expect(changes()).toEqual([])
  })

  it('says that the code is taken, and keeps what I typed', async () => {
    open(NEW, { 'POST /admin/beers': refusal(409, 'codeTaken') })
    await userEvent.type(await screen.findByLabelText('Marque'), 'Canular')
    await describeGriotte()
    await clickButton('Créer la fiche')
    expect(await screen.findByRole('alert')).toHaveTextContent('mène déjà à une autre fiche')
    expect(screen.getByLabelText('Marque')).toHaveValue('Canular')
  })

  it('splits a beer: the code leaves with the collections, the brand is already there', async () => {
    const { changes, router } = open(SPLIT)
    expect(await screen.findByLabelText('Marque')).toHaveValue('Canular')
    expect(screen.getByText('Code 2 000000 000909')).toBeInTheDocument()
    expect(screen.queryByLabelText('Code-barres')).not.toBeInTheDocument()
    await describeGriotte()
    await clickButton('Créer la fiche')
    await waitFor(() => expect(router.state.location.pathname).toBe(`/app/admin/beers/${NEW_ID}`))
    expect(changes()).toEqual([{ route: MOVE, body: { beer: NEW_ID, newBeer: GRIOTTE } }])
  })
})
