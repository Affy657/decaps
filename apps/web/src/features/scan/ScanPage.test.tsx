import { onlineManager, QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { act, render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { axe } from 'vitest-axe'
import { useEffect } from 'react'
import { toGtin, type Gtin } from '@/shared/domain/gtin'
import { addBeer, findLookAlikes, searchBeers } from '@/features/identify/additionApi'
import { shootBeer } from '@/features/identify/beerShot'
import { useBeerCamera } from '@/features/identify/useBeerCamera'
import type { Collection } from '@/features/collection/collectedBeer'
import { COLLECTION_KEY } from '@/features/collection/collectionCache'
import {
  catalogBeerWith,
  collectionOf,
  sentByWith,
  EXPERIENCE_GAINS,
  friendWithBeer,
  ownedBeer,
} from '@/features/collection/testBeers'
import { keepLanguageChoice, type Language } from '@/shared/i18n/languages'
import { PROFILE_KEY } from '@/shared/api/queryClient'
import { answering, startSimulation, stopSimulation } from '@/shared/simulation/simulation'
import { seriesOf } from '@/features/series/testSeries'
import { SERIES_KEY } from '@/features/series/useSeries'
import { heldAnswer, refusal, SAMPLE_PROFILE, stubApi } from '@/shared/test/answers'
import { removeVibrator, stubVibrator } from '@/shared/test/vibrator'
import { withTexts } from '@/shared/test/withTexts'
import { ScanPage } from './ScanPage'
import { readPhoto } from './readPhoto'
import type { ScannedCode } from './scannedCode'
import { useBarcodeScanner } from './useBarcodeScanner'

vi.mock('./useBarcodeScanner')
vi.mock('./readPhoto')
vi.mock('@/features/identify/additionApi')
vi.mock('@/features/identify/beerShot')
vi.mock('@/features/identify/useBeerCamera')
vi.mock('@/shared/api/queryClient', async (importOriginal) => ({
  ...(await importOriginal<object>()),
  shouldRetry: () => false,
}))

const scanner = {
  videoRef: { current: null },
  status: 'idle',
  error: null,
  light: 'absent',
  toggleLight: vi.fn(),
  start: vi.fn(),
  scan: vi.fn(),
  stop: vi.fn(),
} satisfies ReturnType<typeof useBarcodeScanner>

const beerCode = (digits = '2000000000015'): ScannedCode => ({
  kind: 'beer',
  gtin: toGtin(digits, 'ean_13') as Gtin,
})

function readCode(code = beerCode()) {
  vi.mocked(useBarcodeScanner).mockImplementation((onRead) => {
    useEffect(() => onRead(code), [onRead])
    return { ...scanner, status: 'read' }
  })
}

const SCANS = 'POST /me/scans'
const codeRoute = (gtin = '02000000000015') => `GET /codes/${gtin}`
const LOOK_UP = codeRoute()
const answerWith = (status: number, body: unknown, route = LOOK_UP) =>
  stubApi({ [route]: () => Response.json(body, { status }) })
const neverAnswer = (route = LOOK_UP) =>
  stubApi({ [route]: () => new Promise<Response>(() => undefined) })

const PROGRESS = {
  experience: 185,
  level: 5,
  levelProgress: 0.55,
  remainingExperience: 20,
  tier: null,
}
const NEW_LEVEL = { experience: 210, level: 6, levelProgress: 0, remainingExperience: 70 }
const FACTICE = ownedBeer({ id: 'factice', name: 'La Factice Blonde' })
const LIMIT_REACHED = {
  outcome: 'limitReached',
  scannedBeer: {
    id: 'factice',
    name: 'La Factice Blonde',
    brand: 'La Factice',
    variant: 'Blonde',
    style: null,
    color: 'blonde',
    alcoholByVolume: 6.6,
    format: 'bottle33',
    volumeCentiliters: 33,
    catalogPhoto: null,
  },
  waitSeconds: 3900,
}
const newBeer = {
  outcome: 'newBeer',
  beer: FACTICE,
  discovered: false,
  format: 'bottle33',
  isFormatPicked: false,
  beerCount: 19,
  earnedExperience: 10,
  newTraits: { color: null, style: null, brand: null },
  experienceGains: EXPERIENCE_GAINS,
  gainedTier: null,
  sentBy: [],
  progress: PROGRESS,
}

const notOwned = {
  outcome: 'notOwned',
  catalogBeer: catalogBeerWith({ id: 'factice', name: 'La Factice Blonde' }),
  discovered: false,
  format: 'bottle33',
  beerCount: 19,
  earnedExperience: 10,
  newTraits: { color: null, style: null, brand: null },
  experienceGains: EXPERIENCE_GAINS,
  gainedTier: null,
  progress: { ...PROGRESS, experience: 175, levelProgress: 0.35, remainingExperience: 30 },
  nextProgress: PROGRESS,
}

const otherFormatOwned = {
  outcome: 'otherFormatOwned',
  beer: ownedBeer({ ...FACTICE, rating: 2.5 }),
  format: 'can50',
  earnedExperience: 5,
  gainedTier: null,
  progress: PROGRESS,
  nextProgress: PROGRESS,
}
const newFormat = {
  outcome: 'newFormat',
  beer: FACTICE,
  format: 'can50',
  isFormatPicked: false,
  earnedExperience: 5,
  gainedTier: null,
  progress: PROGRESS,
}

const answerAddition = (body: unknown, scanned: object = notOwned) =>
  stubApi({
    [LOOK_UP]: () => Response.json(scanned),
    [SCANS]: () => Response.json(body),
  })

type Visit = {
  readonly language?: Language
  readonly from?: string
  readonly asksForSeries?: boolean
  readonly opening?: Promise<unknown>
}

function renderPage({ language, from = '/', asksForSeries = false, opening }: Visit = {}) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } })
  client.setQueryData(PROFILE_KEY, SAMPLE_PROFILE)
  if (!asksForSeries) client.setQueryData(SERIES_KEY, [])
  const router = createMemoryRouter(
    [
      { path: '/', Component: ScanPage },
      { path: '/app/collection', element: 'The collection' },
      {
        path: '/app/collection/:beerId',
        loader: async () => (await opening) ?? null,
        element: 'The page of the beer',
      },
      { path: '/app/collection/:beerId/formats/:format/photo', element: 'The photo of the beer' },
      { path: '/app/members/:username', element: 'A member' },
    ],
    { initialEntries: [from] },
  )
  const page = render(
    withTexts(
      <QueryClientProvider client={client}>
        <RouterProvider router={router} />
      </QueryClientProvider>,
      language,
    ),
  )
  return { client, router, ...page }
}

const press = (name: string) => userEvent.click(screen.getByRole('button', { name }))

async function add(kind: 'la bière' | 'le format' = 'la bière') {
  await userEvent.click(await screen.findByRole('button', { name: `Ajouter ${kind}` }))
}

const findPageOfBeer = () => screen.findByText('The page of the beer')

async function addFromCollection() {
  const { router } = renderPage()
  await act(() => router.navigate('/app/collection'))
  await act(() => router.navigate('/'))
  await add()
  return router
}

async function typeCode(digits = '2000000000015') {
  await press('Taper le code')
  await userEvent.type(screen.getByRole('textbox'), digits)
  await press('Valider le code')
}

function renderEmptyCollection(visit?: Visit) {
  const page = renderPage(visit)
  page.client.setQueryData(COLLECTION_KEY, { beers: [], progress: PROGRESS })
  return page
}

const keptBeers = (client: QueryClient) =>
  client.getQueryData<Collection>(COLLECTION_KEY)?.beers.map(({ id }) => id)

const UNKNOWN_CODE = { outcome: 'unknownCode', isFirstAddition: false }

const alreadyOwned = {
  outcome: 'alreadyOwned',
  beer: FACTICE,
  format: 'bottle33',
  isFormatPicked: false,
}

async function correct(correction: string) {
  await userEvent.click(await screen.findByRole('button', { name: 'Plus d’actions' }))
  await press(correction)
}

async function chooseCan() {
  await userEvent.click(screen.getByRole('radio', { name: 'Canette' }))
  await userEvent.click(screen.getByRole('radio', { name: '50 cl' }))
}

const heart = () => screen.getByRole('button', { name: 'Aimer cette bière' })
const giveStars = (count: number) =>
  userEvent.click(document.querySelectorAll('[data-star]')[count - 1] as HTMLElement)

async function noteBitter() {
  await press('Noter le goût')
  await userEvent.click(screen.getAllByRole('radio', { name: '4 sur 5' })[0] as HTMLElement)
  await press('Valider')
}

const NOTED_TASTE = { bitter: 4, sweet: null, sour: null, fruity: null, roasted: null }

async function takeItsPhoto() {
  URL.createObjectURL = () => 'blob:photo'
  vi.mocked(shootBeer).mockResolvedValue({ photo: new Blob(['photo']), problem: null })
  vi.mocked(searchBeers).mockResolvedValue([])
  vi.mocked(findLookAlikes).mockResolvedValue([])
  await screen.findByRole('heading', { name: 'Nouveau code' })
  await press('Prendre la photo')
  await screen.findByRole('heading', { name: 'Et le dos ?' })
  await press('Passer')
}

async function sendUnknownBeer() {
  await takeItsPhoto()
  await userEvent.type(await screen.findByLabelText('Nom de la bière'), 'Canular Cerise')
  await userEvent.click(screen.getByRole('radio', { name: '33 cl' }))
  await press('Ajouter au catalogue')
}

describe('ScanPage', () => {
  beforeEach(() => {
    vi.mocked(useBarcodeScanner).mockReturnValue(scanner)
    vi.mocked(useBeerCamera).mockReturnValue({
      videoRef: { current: document.createElement('video') },
      status: 'ready',
      light: 'absent',
      toggleLight: vi.fn(),
    })
  })

  afterEach(() => {
    stopSimulation()
    keepLanguageChoice('phone')
    onlineManager.setOnline(true)
    vi.unstubAllGlobals()
    removeVibrator()
    vi.clearAllMocks()
  })

  it('offers to start the camera', async () => {
    renderPage()
    await userEvent.click(screen.getByRole('button', { name: 'Lancer la caméra' }))
    expect(scanner.start).toHaveBeenCalledOnce()
  })

  it('closes on the collection while no code is read', async () => {
    renderPage()
    await userEvent.click(screen.getByRole('button', { name: 'Fermer' }))
    expect(screen.getByText('The collection')).toBeInTheDocument()
  })

  it('opens the profile of the friend whose QR code it reads', async () => {
    readCode({ kind: 'member', username: 'Lucas' })
    const requests = answerWith(200, newBeer)
    const { router } = renderPage()
    expect(await screen.findByText('A member')).toBeInTheDocument()
    expect(router.state.location.pathname).toBe('/app/members/Lucas')
    expect(requests).toHaveLength(0)
  })

  it('does not come back to the camera from the profile of a friend', async () => {
    const { router } = renderPage({ from: '/app/collection' })
    readCode({ kind: 'member', username: 'Lucas' })
    await act(() => router.navigate('/'))
    await screen.findByText('A member')
    await act(() => router.navigate(-1))
    expect(await screen.findByText('The collection')).toBeInTheDocument()
  })

  it('opens the profile of a friend from a photo of their QR code', async () => {
    vi.mocked(useBarcodeScanner).mockReturnValue({
      ...scanner,
      status: 'error',
      error: 'camera-denied',
    })
    vi.mocked(readPhoto).mockResolvedValue({ kind: 'member', username: 'Lucas' })
    renderPage()
    await userEvent.upload(
      screen.getByLabelText('Prendre le code en photo'),
      new File(['code'], 'code.jpg', { type: 'image/jpeg' }),
    )
    expect(await screen.findByText('A member')).toBeInTheDocument()
  })

  it('leaves the result without a way to close it', async () => {
    readCode()
    answerWith(200, { outcome: 'pack' })
    renderPage()
    await screen.findByRole('heading', { level: 1 })
    expect(screen.queryByRole('button', { name: 'Fermer' })).not.toBeInTheDocument()
  })

  it('speaks English on an English phone', () => {
    renderPage({ language: 'en' })
    expect(screen.getByRole('heading', { name: 'Allow the camera' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Start the camera' })).toBeInTheDocument()
  })

  it('explains a camera error', () => {
    vi.mocked(useBarcodeScanner).mockReturnValue({
      ...scanner,
      status: 'error',
      error: 'camera-denied',
    })
    renderPage()
    expect(screen.getByRole('alert')).toHaveTextContent('La caméra est bloquée')
  })

  it('keeps the camera on screen while it looks for the beer', () => {
    readCode()
    neverAnswer()
    renderPage()
    expect(screen.getByRole('status', { name: 'Chargement' })).toBeInTheDocument()
  })

  it('asks the server again after a failure', async () => {
    readCode()
    answerWith(500, {})
    renderPage()
    await screen.findByRole('alert')
    answerWith(200, UNKNOWN_CODE)
    await userEvent.click(screen.getByRole('button', { name: 'Réessayer' }))
    expect(await screen.findByRole('heading', { name: 'Nouveau code' })).toBeInTheDocument()
  })

  it('is felt at each failure', async () => {
    readCode()
    answerWith(500, {})
    const vibrator = stubVibrator()
    renderPage()
    const retry = await screen.findByRole('button', { name: 'Réessayer' })
    expect(vibrator).toHaveBeenCalledOnce()
    await userEvent.click(retry)
    await waitFor(() => expect(vibrator).toHaveBeenCalledTimes(2))
  })

  it('stays on the problem while it asks again', async () => {
    readCode()
    answerWith(400, { status: 400, code: 'invalidGtin' })
    renderPage()
    await screen.findByRole('alert')
    neverAnswer()
    await userEvent.click(screen.getByRole('button', { name: 'Réessayer' }))
    expect(screen.getByRole('button', { name: 'Réessayer' })).toHaveAttribute('aria-busy', 'true')
    expect(screen.getByRole('alert')).toHaveTextContent('Ce code-barres n’est pas valide')
  })

  it('shows the code it read when the beer is unknown', async () => {
    readCode(beerCode('2000000000022'))
    answerWith(200, UNKNOWN_CODE, codeRoute('02000000000022'))
    renderPage()
    await takeItsPhoto()
    expect(await screen.findByText('Code 2 000000 000022')).toBeInTheDocument()
  })

  it('moves the focus to the title of the result', async () => {
    readCode()
    answerWith(200, UNKNOWN_CODE)
    renderPage()
    expect(await screen.findByRole('heading', { name: 'Nouveau code' })).toHaveFocus()
  })

  it('offers to try again after a camera error', async () => {
    vi.mocked(useBarcodeScanner).mockReturnValue({
      ...scanner,
      status: 'error',
      error: 'camera-failed',
    })
    renderPage()
    await userEvent.click(screen.getByRole('button', { name: 'Réessayer' }))
    expect(scanner.start).toHaveBeenCalledOnce()
  })

  it('waits while the camera starts', () => {
    vi.mocked(useBarcodeScanner).mockReturnValue({ ...scanner, status: 'starting' })
    renderPage()
    expect(screen.getByRole('button', { name: 'Lancer la caméra' })).toHaveAttribute(
      'aria-busy',
      'true',
    )
  })

  it('says where to aim while scanning', () => {
    vi.mocked(useBarcodeScanner).mockReturnValue({ ...scanner, status: 'scanning' })
    renderPage()
    expect(screen.getByText('Vise le code')).toBeInTheDocument()
  })

  it('turns on the light of the phone', async () => {
    vi.mocked(useBarcodeScanner).mockReturnValue({ ...scanner, status: 'scanning', light: 'off' })
    renderPage()
    await press('Allumer la lampe')
    expect(scanner.toggleLight).toHaveBeenCalledOnce()
  })

  it('hides the camera once the beer is there', async () => {
    readCode()
    answerWith(404, null)
    const { container } = renderPage()
    expect(container.querySelector('.curtain')).not.toBeInTheDocument()
    await screen.findByRole('alert')
    expect(container.querySelector('.curtain')).toBeInTheDocument()
  })

  it('offers to scan another beer', async () => {
    readCode()
    answerWith(404, null)
    renderPage()
    await userEvent.click(await screen.findByRole('button', { name: 'Scanner une autre bière' }))
    expect(scanner.scan).toHaveBeenCalledOnce()
  })

  it('shows a beer that the member does not have, without adding it', async () => {
    readCode()
    const requests = answerWith(200, {
      ...notOwned,
      catalogBeer: {
        ...notOwned.catalogBeer,
        friends: [friendWithBeer({ username: 'Lucas' })],
        sentBy: [sentByWith()],
      },
    })
    const { client, container } = renderEmptyCollection()
    expect(await screen.findByRole('heading', { name: 'Nouvelle bière' })).toHaveFocus()
    expect(screen.getByText('Envoyée par Inès')).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'La Factice Blonde' })).toBeInTheDocument()
    expect(screen.getByRole('list', { name: 'Chez tes amis' })).toHaveTextContent('Lucas')
    expect(await axe(container)).toHaveNoViolations()
    await press('Plus d’actions')
    expect(screen.getByRole('link', { name: 'Voir la bière' })).toHaveAttribute(
      'href',
      '/app/collection/factice',
    )
    expect(screen.getByRole('button', { name: 'Pas la bonne ?' })).toBeInTheDocument()
    await userEvent.click(
      within(screen.getByRole('dialog')).getByRole('button', { name: 'Fermer' }),
    )
    await press('Scanner')
    expect(scanner.scan).toHaveBeenCalledOnce()
    expect(requests.map(({ route }) => route)).toEqual([LOOK_UP])
    expect(keptBeers(client)).toEqual([])
  })

  it('shows a beer whose format nobody picked yet', async () => {
    readCode()
    answerWith(200, { ...notOwned, format: null })
    const { container } = renderPage()
    expect(await screen.findByRole('heading', { name: 'Nouvelle bière' })).toBeInTheDocument()
    expect(screen.getByRole('group', { name: 'Quel format\u00a0?' })).toBeInTheDocument()
    expect(await axe(container)).toHaveNoViolations()
  })

  it('takes the rating, the heart and the taste before the beer is added', async () => {
    readCode()
    const requests = answerAddition(newBeer)
    renderPage()
    await screen.findByRole('heading', { name: 'Nouvelle bière' })
    await giveStars(4)
    await userEvent.click(heart())
    await noteBitter()
    expect(requests).toHaveLength(1)
    await add()
    await findPageOfBeer()
    expect(requests).toHaveLength(2)
    expect(requests[1]).toEqual({
      route: SCANS,
      body: {
        scanId: expect.any(String),
        gtin: '02000000000015',
        format: 'bottle33',
        opinion: { rating: 4, liked: true, taste: NOTED_TASTE },
      },
    })
  })

  it('celebrates a new beer as soon as it is read, and adds nothing', async () => {
    readCode()
    const requests = answerWith(200, {
      ...notOwned,
      earnedExperience: 20,
      newTraits: { color: null, style: 'ipa', brand: null },
    })
    const { container } = renderPage()
    expect(await screen.findByText('Ta première IPA')).toBeInTheDocument()
    expect(screen.getByText('+20 XP')).toBeInTheDocument()
    expect(screen.getByText('19e')).toBeInTheDocument()
    expect(screen.getByText(/encore 20 XP/)).toBeInTheDocument()
    expect(container.querySelector('.uncapping')).toBeInTheDocument()
    expect(requests.map(({ route }) => route)).toEqual([LOOK_UP])
  })

  it('announces a beer that nobody has before it is added', async () => {
    readCode()
    answerWith(200, { ...notOwned, discovered: true, earnedExperience: 30 })
    renderPage()
    expect(await screen.findByRole('heading', { name: 'Du jamais vu' })).toHaveFocus()
    expect(screen.getByText('Personne ne l’avait')).toBeInTheDocument()
  })

  it('lands the tag of a chosen format at once', async () => {
    readCode()
    answerWith(200, { ...notOwned, format: null })
    const { container } = renderPage()
    await screen.findByRole('heading', { name: 'Nouvelle bière' })
    await chooseCan()
    expect(container.querySelector('.format.chosen')).toBeInTheDocument()
  })

  it('keeps the opinion when the addition fails, and sends what it became', async () => {
    readCode()
    stubApi({
      [LOOK_UP]: () => Response.json(notOwned),
      [SCANS]: () => Response.json({}, { status: 500 }),
    })
    renderPage()
    await screen.findByRole('heading', { name: 'Nouvelle bière' })
    await giveStars(4)
    await add()
    await screen.findByRole('alert')
    expect(screen.getByRole('slider', { name: 'Ta note' })).toHaveValue('4')
    await giveStars(2)
    const retried = answerWith(200, newBeer, SCANS)
    await press('Réessayer')
    await findPageOfBeer()
    expect(retried[0]?.body).toMatchObject({ opinion: { rating: 2, liked: false } })
  })

  it('locks the opinion that waits for the network with the beer', async () => {
    readCode()
    answerAddition(newBeer)
    renderPage()
    await screen.findByRole('heading', { name: 'Nouvelle bière' })
    onlineManager.setOnline(false)
    await giveStars(4)
    await add()
    await screen.findByRole('heading', { name: 'Pas de réseau' })
    expect(document.querySelector('[data-star]')?.closest('[inert]')).toBeInTheDocument()
  })

  it('starts no other scan before it knows whether the beer is added', async () => {
    readCode()
    const addition = heldAnswer()
    stubApi({ [LOOK_UP]: () => Response.json(notOwned), [SCANS]: () => addition.promise })
    renderPage()
    await add()
    expect(screen.getByRole('button', { name: 'Scanner' })).toBeDisabled()
    addition.release(refusal(500, 'unexpected')())
    expect(await screen.findByRole('alert')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Scanner' })).toBeEnabled()
  })

  it('waits on the beer while it is added', async () => {
    readCode()
    stubApi({
      [LOOK_UP]: () => Response.json(notOwned),
      [SCANS]: () => new Promise<Response>(() => undefined),
    })
    renderPage()
    await add()
    expect(screen.getByRole('button', { name: 'Ajouter la bière' })).toHaveAttribute(
      'aria-busy',
      'true',
    )
  })

  it('offers the format that the member does not have', async () => {
    readCode()
    const requests = answerAddition(newFormat, otherFormatOwned)
    const { container } = renderPage()
    expect(await screen.findByRole('heading', { name: 'Nouveau format' })).toHaveFocus()
    expect(screen.getByText('Déjà en bouteille 33 cl')).toBeInTheDocument()
    expect(screen.getByText('+5 XP')).toBeInTheDocument()
    expect(screen.getByRole('slider', { name: 'Ta note' })).toHaveValue('2.5')
    expect(await axe(container)).toHaveNoViolations()
    expect(document.querySelector('.cap')).toHaveTextContent('2 formats')
    expect(requests).toHaveLength(1)
    await add('le format')
    await findPageOfBeer()
    expect(requests[1]?.body).toMatchObject({ format: 'can50', opinion: null })
  })

  it('changes the rating of a beer along with its new format', async () => {
    readCode()
    const requests = answerAddition(newFormat, otherFormatOwned)
    renderPage()
    await screen.findByRole('heading', { name: 'Nouveau format' })
    await giveStars(4)
    await add('le format')
    await findPageOfBeer()
    expect(requests.map(({ route }) => route)).toEqual([LOOK_UP, SCANS])
    expect(requests[1]?.body).toMatchObject({ opinion: { rating: 4, liked: false } })
  })

  it('promises no XP for a picked format that the member already has', async () => {
    readCode()
    answerWith(200, { ...otherFormatOwned, format: null })
    renderPage()
    expect(await screen.findByRole('heading', { name: 'Nouveau format' })).toBeInTheDocument()
    expect(screen.getByText('Déjà en bouteille 33 cl')).toBeInTheDocument()
    expect(screen.getByText('+5 XP')).toBeInTheDocument()
    await userEvent.click(screen.getByRole('radio', { name: '33 cl' }))
    expect(screen.queryByText('+5 XP')).not.toBeInTheDocument()
  })

  it('adds the beer to the collection once the member says so', async () => {
    readCode()
    const requests = answerAddition(newBeer)
    const vibrator = stubVibrator()
    const { client } = renderEmptyCollection()
    await screen.findByRole('heading', { name: 'Nouvelle bière' })
    expect(keptBeers(client)).toEqual([])
    vibrator.mockClear()
    await add()
    expect(await findPageOfBeer()).toBeInTheDocument()
    expect(keptBeers(client)).toEqual(['factice'])
    expect(vibrator).toHaveBeenCalled()
    expect(requests).toEqual([
      { route: LOOK_UP, body: null },
      {
        route: SCANS,
        body: {
          scanId: expect.any(String),
          gtin: '02000000000015',
          format: 'bottle33',
          opinion: null,
        },
      },
    ])
  })

  it('names the series that the beer would move on, without leaving the screen', async () => {
    const lookUp = heldAnswer()
    readCode()
    const requests = stubApi({
      [LOOK_UP]: () => lookUp.promise,
      'GET /series': () => Response.json([seriesOf('lies', ['factice', 'owned', 'missing'])]),
      'GET /me/collection': () => Response.json(collectionOf(ownedBeer({ id: 'owned' }))),
    })
    renderPage({ asksForSeries: true })
    await waitFor(() => expect(requests.map(({ route }) => route)).toContain('GET /me/collection'))
    lookUp.release(Response.json(notOwned))
    const advanced = await screen.findByRole('list', { name: 'Ton album avance' })
    expect(within(advanced).getByText('2 sur 3')).toBeInTheDocument()
    expect(within(advanced).queryByRole('link')).not.toBeInTheDocument()
    expect(requests.filter(({ route }) => route === 'GET /series')).toHaveLength(1)
  })

  it('names no series for a new format', async () => {
    readCode()
    answerWith(200, otherFormatOwned)
    const { client } = renderEmptyCollection()
    client.setQueryData(SERIES_KEY, [seriesOf('lies', ['factice', 'owned'])])
    expect(await screen.findByRole('heading', { name: 'Nouveau format' })).toBeInTheDocument()
    expect(screen.queryByRole('list', { name: 'Ton album avance' })).not.toBeInTheDocument()
  })

  it('celebrates the beer even when the series do not answer', async () => {
    readCode()
    stubApi({
      [LOOK_UP]: () => Response.json(notOwned),
      'GET /series': refusal(500, 'unexpected'),
    })
    renderPage({ asksForSeries: true })
    expect(await screen.findByRole('heading', { name: 'Nouvelle bière' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Scanner' })).toBeInTheDocument()
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })

  it('tells how many formats of the beer are already there', async () => {
    readCode()
    answerWith(200, {
      ...otherFormatOwned,
      beer: ownedBeer({
        ...FACTICE,
        formats: (['bottle33', 'bottle75'] as const).map((format) => ({
          format,
          volumeCentiliters: 33,
          addedAt: '2026-11-12T20:00:00Z',
          correctableCode: null,
        })),
      }),
    })
    renderPage()
    expect(await screen.findByText('Déjà en 2 formats')).toBeInTheDocument()
  })

  it('shows no other screen between the scanned beer and its page', async () => {
    const addition = heldAnswer()
    readCode()
    stubApi({ [LOOK_UP]: () => Response.json(notOwned), [SCANS]: () => addition.promise })
    renderPage()
    const titles: (string | null)[] = []
    const watcher = new MutationObserver(() => {
      const title = document.querySelector('h1')?.textContent ?? null
      if (title !== null && title !== titles.at(-1)) titles.push(title)
    })
    await screen.findByRole('heading', { name: 'Nouvelle bière' })
    watcher.observe(document.body, { childList: true, subtree: true, characterData: true })
    await add()
    addition.release(Response.json({ ...newBeer, gainedTier: 'silver', progress: NEW_LEVEL }))
    await findPageOfBeer()
    watcher.disconnect()
    expect(titles.filter((title) => title !== 'Nouvelle bière')).toEqual([])
  })

  it('does not celebrate again when a second try adds the beer', async () => {
    const pageOfBeer = heldAnswer()
    readCode()
    stubApi({
      [LOOK_UP]: () => Response.json(notOwned),
      [SCANS]: refusal(500, 'unexpected'),
    })
    const { client } = renderEmptyCollection({ opening: pageOfBeer.promise })
    await add()
    await screen.findByRole('heading', { name: 'On a tout renversé' })
    answerWith(200, newBeer, SCANS)
    await press('Réessayer')
    await waitFor(() => expect(keptBeers(client)).toEqual(['factice']))
    expect(screen.getByRole('button', { name: 'Réessayer' })).toHaveAttribute('aria-busy', 'true')
    expect(screen.queryByRole('heading', { name: 'Nouvelle bière' })).not.toBeInTheDocument()
    pageOfBeer.release(Response.json(null))
    expect(await findPageOfBeer()).toBeInTheDocument()
  })

  it('keeps the menu of the beer out of reach while the addition leaves', async () => {
    readCode()
    stubApi({ [LOOK_UP]: () => Response.json(notOwned), [SCANS]: () => heldAnswer().promise })
    renderPage()
    await add()
    expect(screen.getByRole('button', { name: 'Plus d’actions' }).closest('[inert]')).not.toBeNull()
  })

  it('promises nothing for a format that the member already has', async () => {
    readCode()
    answerWith(200, {
      ...otherFormatOwned,
      beer: ownedBeer({
        ...FACTICE,
        formats: [
          {
            format: 'can50',
            volumeCentiliters: 50,
            addedAt: '2026-11-12T20:00:00Z',
            correctableCode: null,
          },
        ],
      }),
      format: null,
      nextProgress: NEW_LEVEL,
    })
    renderPage()
    expect(await screen.findByText('Tu passes au niveau 6')).toBeInTheDocument()
    expect(screen.getByText('2')).toBeInTheDocument()
    await chooseCan()
    expect(screen.queryByText('Tu passes au niveau 6')).not.toBeInTheDocument()
    expect(screen.queryByText('2')).not.toBeInTheDocument()
  })

  it('leaves a scanned beer for the collection, without adding it', async () => {
    readCode()
    const requests = answerAddition(newBeer)
    renderPage()
    await screen.findByRole('heading', { name: 'Nouvelle bière' })
    await press('Fermer')
    expect(screen.getByText('The collection')).toBeInTheDocument()
    expect(requests.map(({ route }) => route)).toEqual([LOOK_UP])
  })

  it('keeps the beer on screen while its addition waits for the network', async () => {
    readCode()
    answerAddition(newBeer)
    const { container } = renderPage()
    const beer = await screen.findByRole('heading', { name: 'La Factice Blonde' })
    onlineManager.setOnline(false)
    await add()
    expect(await screen.findByRole('heading', { name: 'Pas de réseau' })).toHaveFocus()
    expect(beer).toBeInTheDocument()
    expect(screen.getByText(/s’ajoutera dès que la connexion reviendra/)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Réessayer' })).toBeInTheDocument()
    expect(await axe(container)).toHaveNoViolations()
  })

  it('adds the beer when the network returns, without asking again', async () => {
    readCode()
    const addition = heldAnswer()
    const requests = stubApi({
      [LOOK_UP]: () => Response.json(notOwned),
      [SCANS]: () => addition.promise,
    })
    const { client } = renderPage()
    await screen.findByRole('heading', { name: 'Nouvelle bière' })
    onlineManager.setOnline(false)
    await add()
    await screen.findByRole('heading', { name: 'Pas de réseau' })
    onlineManager.setOnline(true)
    act(() => void client.resumePausedMutations())
    await waitFor(() => expect(requests).toHaveLength(2))
    expect(screen.getByRole('heading', { name: 'Pas de réseau' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /Réessayer/ })).toHaveAttribute('aria-busy', 'true')
    addition.release(Response.json(newBeer))
    expect(await findPageOfBeer()).toBeInTheDocument()
    expect(requests.map(({ route }) => route)).toEqual([LOOK_UP, SCANS])
  })

  it('keeps the right beer when an earlier code is answered late', async () => {
    const lateLookUp = heldAnswer()
    const lateBeer = catalogBeerWith({ id: 'pipeau', name: 'Pipeau Brune' })
    stubApi({
      [LOOK_UP]: () => lateLookUp.promise,
      [codeRoute('02000000000022')]: () => Response.json(notOwned),
      [SCANS]: () => Response.json({}, { status: 500 }),
    })
    renderPage()
    await typeCode()
    await press('Retour')
    await typeCode('2000000000022')
    await screen.findByRole('heading', { name: 'Nouvelle bière' })
    await act(async () => {
      lateLookUp.release(Response.json({ ...notOwned, catalogBeer: lateBeer }))
      await lateLookUp.promise
    })
    await add()
    expect(await screen.findByRole('alert')).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'La Factice Blonde' })).toBeInTheDocument()
  })

  it('drops a scan that waited for the network, once another one is started', async () => {
    readCode()
    onlineManager.setOnline(false)
    const requests = answerWith(200, notOwned)
    const { client } = renderPage()
    await userEvent.click(await screen.findByRole('button', { name: 'Scanner une autre bière' }))
    onlineManager.setOnline(true)
    await client.resumePausedMutations()
    expect(requests).toEqual([])
  })

  it('drops an addition that waited for the network, once the member leaves it', async () => {
    readCode()
    const requests = answerAddition(newBeer)
    const { client } = renderPage()
    await screen.findByRole('heading', { name: 'Nouvelle bière' })
    onlineManager.setOnline(false)
    await add()
    await userEvent.click(await screen.findByRole('button', { name: 'Scanner' }))
    onlineManager.setOnline(true)
    await client.resumePausedMutations()
    expect(requests.map(({ route }) => route)).toEqual([LOOK_UP])
  })

  it('drops every try of a waiting scan', async () => {
    readCode()
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('Failed to fetch')))
    onlineManager.setOnline(false)
    const { client } = renderPage()
    await userEvent.click(await screen.findByRole('button', { name: 'Réessayer' }))
    await userEvent.click(screen.getByRole('button', { name: 'Fermer' }))
    expect(screen.getByText('The collection')).toBeInTheDocument()
    expect(
      client
        .getMutationCache()
        .getAll()
        .filter(({ state }) => state.isPaused),
    ).toEqual([])
  })

  it('finds the network again when the phone wrongly says there is none', async () => {
    readCode()
    onlineManager.setOnline(false)
    stubApi({
      'GET /health/ready': () => new Response(null),
      [LOOK_UP]: () => Response.json(notOwned),
    })
    const { client } = renderPage()
    client.mount()
    await userEvent.click(await screen.findByRole('button', { name: 'Réessayer' }))
    expect(await screen.findByRole('heading', { name: 'Nouvelle bière' })).toBeInTheDocument()
    client.unmount()
  })

  it('leaves the screen while it waits for the server', async () => {
    readCode()
    neverAnswer()
    renderPage()
    await press('Fermer')
    expect(screen.getByText('The collection')).toBeInTheDocument()
  })

  it('returns to the camera with the back button of the phone', async () => {
    const { router } = renderPage()
    await press('Taper le code')
    await act(() => router.navigate(-1))
    expect(screen.queryByRole('textbox')).not.toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Lancer la caméra' })).toBeInTheDocument()
  })

  it('asks again with the same scan, so that the beer is added once', async () => {
    readCode()
    const failures = stubApi({
      [LOOK_UP]: () => Response.json(notOwned),
      [SCANS]: () => Response.json({}, { status: 500 }),
    })
    renderPage()
    await add()
    await screen.findByRole('alert')
    const successes = answerWith(200, newBeer, SCANS)
    await userEvent.click(screen.getByRole('button', { name: 'Réessayer' }))
    await findPageOfBeer()
    expect(successes[0]?.body).toEqual(failures.at(-1)?.body)
  })

  it('opens the page of the added beer, from which going back skips the camera', async () => {
    readCode()
    answerAddition(newBeer)
    const router = await addFromCollection()
    await findPageOfBeer()
    expect(router.state.location.pathname).toBe('/app/collection/factice')
    await act(() => router.navigate(-1))
    expect(screen.getByText('The collection')).toBeInTheDocument()
  })

  it('goes back to the scanned beer from its page, before adding it', async () => {
    readCode()
    stubApi({ [LOOK_UP]: () => Response.json(notOwned) })
    const { router } = renderPage()
    await userEvent.click(await screen.findByRole('button', { name: 'Plus d’actions' }))
    await userEvent.click(screen.getByRole('link', { name: 'Voir la bière' }))
    expect(screen.getByText('The page of the beer')).toBeInTheDocument()
    await act(() => router.navigate(-1))
    expect(router.state.location.pathname).toBe('/')
  })

  it('says since when the beer is there', async () => {
    readCode()
    answerWith(200, {
      outcome: 'alreadyOwned',
      beer: ownedBeer({
        name: 'La Factice Blonde',
        rating: 2.5,
        formats: [
          {
            format: 'bottle33',
            volumeCentiliters: 33,
            addedAt: '2026-11-12T20:00:00Z',
            correctableCode: null,
          },
        ],
      }),
      format: 'bottle33',
    })
    const { client } = renderEmptyCollection()
    expect(await screen.findByRole('heading', { name: 'Tu l’as déjà' })).toHaveFocus()
    expect(keptBeers(client)).toEqual(['postiche'])
    expect(screen.getByText('Scannée le 12 novembre 2026')).toBeInTheDocument()
    expect(screen.getByText('2,5')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Voir la bière' })).toHaveAttribute(
      'href',
      '/app/collection/postiche',
    )
    await press('Plus d’actions')
    await press('Pas la bonne ?')
    expect(screen.getByText(/Ce code correspond à La Factice Blonde/)).toBeInTheDocument()
  })

  it('lets the member dispute the beer of the code before adding it', async () => {
    vi.mocked(searchBeers).mockResolvedValue([])
    vi.mocked(findLookAlikes).mockResolvedValue([])
    readCode()
    stubApi({
      [LOOK_UP]: () => Response.json(notOwned),
      [SCANS]: () => Response.json(newBeer),
      'POST /codes/02000000000015/claims': () => new Response(null, { status: 204 }),
    })
    const { client } = renderEmptyCollection()
    await correct('Pas la bonne ?')
    expect(screen.queryByRole('heading', { name: 'Nouvelle bière' })).not.toBeInTheDocument()
    await userEvent.type(screen.getByLabelText('Nom de la bière'), 'Bobard Triple')
    await press('Envoyer')
    await screen.findByRole('heading', { name: 'C’est noté' })
    expect(client.getQueryState(COLLECTION_KEY)?.isInvalidated).toBe(true)
    await press('Scanner')
    expect(scanner.scan).toHaveBeenCalledOnce()
  })

  it('adds the chosen format before it moves it to the right beer', async () => {
    vi.mocked(searchBeers).mockResolvedValue([])
    readCode()
    const requests = stubApi({
      [LOOK_UP]: () => Response.json({ ...otherFormatOwned, format: null }),
      [SCANS]: () => Response.json(newFormat),
      'POST /codes/02000000000015/claims': () => new Response(null, { status: 204 }),
    })
    renderPage()
    await screen.findByRole('heading', { name: 'Nouveau format' })
    await chooseCan()
    await giveStars(4)
    await correct('Pas la bonne ?')
    await userEvent.type(screen.getByLabelText('Nom de la bière'), 'Bobard Triple')
    await press('Envoyer')
    await screen.findByRole('heading', { name: 'C’est noté' })
    expect(requests.slice(-2)).toMatchObject([
      { route: SCANS, body: { format: 'can50', opinion: null } },
      { route: 'POST /codes/02000000000015/claims' },
    ])
  })

  it('lets the member correct the format that they picked', async () => {
    readCode()
    const requests = stubApi({
      [LOOK_UP]: () => Response.json({ ...alreadyOwned, isFormatPicked: true }),
      'PUT /codes/02000000000015/format': () => new Response(null, { status: 204 }),
    })
    const { client } = renderEmptyCollection()
    await correct('Changer le format')
    expect(screen.getByRole('heading', { name: 'Quel format\u00a0?' })).toHaveFocus()
    await chooseCan()
    await press('Valider ce format')
    expect(await screen.findByRole('heading', { name: 'C’est corrigé' })).toHaveFocus()
    expect(screen.getByText(/La Factice Blonde est en canette 50 cl/)).toBeInTheDocument()
    expect(requests.at(-1)).toEqual({
      route: 'PUT /codes/02000000000015/format',
      body: { format: 'can50' },
    })
    expect(client.getQueryState(COLLECTION_KEY)?.isInvalidated).toBe(true)
  })

  it('does not offer to change a format that the member did not pick', async () => {
    readCode()
    answerWith(200, alreadyOwned)
    renderPage()
    await screen.findByRole('heading', { name: 'Tu l’as déjà' })
    await press('Plus d’actions')
    expect(screen.getByRole('button', { name: 'Pas la bonne ?' })).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Changer le format' })).not.toBeInTheDocument()
  })

  it('disputes no beer before its format is known', async () => {
    readCode()
    answerWith(200, { ...notOwned, format: null })
    renderPage()
    await screen.findByRole('heading', { name: 'Nouvelle bière' })
    await press('Plus d’actions')
    expect(screen.queryByRole('button', { name: 'Pas la bonne ?' })).not.toBeInTheDocument()
    await userEvent.click(
      within(screen.getByRole('dialog')).getByRole('button', { name: 'Fermer' }),
    )
    await chooseCan()
    await correct('Pas la bonne ?')
    expect(screen.getByRole('heading', { name: 'Pas la bonne ?' })).toHaveFocus()
  })

  it('keeps the rating given before a dispute that is given up', async () => {
    readCode()
    answerWith(200, notOwned)
    renderPage()
    await userEvent.click(await screen.findByRole('button', { name: 'Aimer cette bière' }))
    await correct('Pas la bonne ?')
    await press('Retour')
    expect(screen.getByRole('heading', { name: 'Nouvelle bière' })).toHaveFocus()
    expect(heart()).toHaveAttribute('aria-pressed', 'true')
  })

  it('jokes about a book, which is never a beer', async () => {
    keepLanguageChoice('fr')
    readCode(beerCode('9782000000013'))
    answerWith(200, UNKNOWN_CODE, codeRoute('09782000000013'))
    const vibrator = stubVibrator()
    const { container } = renderPage()
    expect(await screen.findByRole('heading', { name: 'Bonne lecture\u00a0!' })).toHaveFocus()
    expect(vibrator).toHaveBeenCalledOnce()
    expect(screen.getByRole('img', { name: 'Un livre, barré' })).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Si, c’est une bière' })).not.toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Voir ma collection' })).toBeInTheDocument()
    expect(await axe(container)).toHaveNoViolations()
    await press('Scanner une bière')
    expect(scanner.scan).toHaveBeenCalledOnce()
  })

  it('promises no addition of a book, even over the limit', async () => {
    keepLanguageChoice('fr')
    readCode(beerCode('9782000000013'))
    answerWith(200, { ...LIMIT_REACHED, scannedBeer: null }, codeRoute('09782000000013'))
    renderPage()
    expect(await screen.findByRole('heading', { name: 'Bonne lecture\u00a0!' })).toHaveFocus()
  })

  it('adds the beer of a maker that it took for another product', async () => {
    keepLanguageChoice('fr')
    readCode(beerCode('3068320124544'))
    answerWith(200, UNKNOWN_CODE, codeRoute('03068320124544'))
    renderPage()
    await screen.findByRole('heading', { name: 'Excellent choix' })
    expect(scanner.stop).not.toHaveBeenCalled()
    await press('Si, c’est une bière')
    expect(await screen.findByRole('heading', { name: 'Nouveau code' })).toBeInTheDocument()
    expect(scanner.stop).toHaveBeenCalled()
  })

  it('never jokes about a beer of the catalog, whoever makes it', async () => {
    readCode(beerCode('3068320124544'))
    answerWith(200, notOwned, codeRoute('03068320124544'))
    renderPage()
    expect(await screen.findByRole('heading', { name: 'Nouvelle bière' })).toBeInTheDocument()
  })

  it('refuses a pack', async () => {
    readCode()
    answerWith(200, { outcome: 'pack' })
    const vibrator = stubVibrator()
    renderPage()
    expect(await screen.findByRole('heading', { name: 'Bien tenté !' })).toHaveFocus()
    expect(vibrator).toHaveBeenCalledOnce()
    await userEvent.click(screen.getByRole('button', { name: 'Scanner une bière' }))
    expect(scanner.scan).toHaveBeenCalledOnce()
  })

  it('leaves a beer out once the limit is reached, then offers to try again', async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true })
    readCode()
    const refused = answerAddition(LIMIT_REACHED)
    const vibrator = stubVibrator()
    const { client, container } = renderEmptyCollection()
    await add()
    expect(await screen.findByRole('heading', { name: 'Tout doux !' })).toHaveFocus()
    expect(vibrator).toHaveBeenCalled()
    expect(screen.getByRole('heading', { name: 'La Factice Blonde' })).toBeInTheDocument()
    expect(
      screen.getByText('Tu scannes plus vite que ton ombre. Tu pourras l’ajouter dans 1 h 05 min.'),
    ).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Réessayer' })).not.toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Voir la bière' })).toHaveAttribute(
      'href',
      '/app/collection/factice',
    )
    expect(keptBeers(client)).toEqual([])
    expect(await axe(container)).toHaveNoViolations()

    await act(() => vi.advanceTimersByTimeAsync(3_900_000))
    const added = answerWith(200, newBeer, SCANS)
    await userEvent.click(screen.getByRole('button', { name: 'Réessayer' }))
    expect(await findPageOfBeer()).toBeInTheDocument()
    expect(added[0]?.body).toEqual(refused.at(-1)?.body)
    vi.useRealTimers()
  })

  it('says how many beers the collection takes', async () => {
    readCode()
    answerAddition(LIMIT_REACHED)
    renderPage()
    await add()
    await userEvent.click(
      await screen.findByRole('button', { name: 'En savoir plus : Limite d’ajouts' }),
    )
    expect(
      screen.getByText(
        /5 nouvelles bières en 10 minutes.*Jusqu’au 7 janvier, tu as droit au double/,
      ),
    ).toBeInTheDocument()
  })

  it('refuses an unknown code over the limit before its photo', async () => {
    readCode()
    answerWith(200, { ...LIMIT_REACHED, scannedBeer: null, waitSeconds: 480 })
    renderPage()
    expect(await screen.findByRole('heading', { name: 'Tout doux !' })).toHaveFocus()
    expect(
      screen.getByText('Tu scannes plus vite que ton ombre. Tu pourras l’ajouter dans 8 min.'),
    ).toBeInTheDocument()
    expect(screen.queryByRole('link', { name: 'Voir la bière' })).not.toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Voir ma collection' })).toBeInTheDocument()
    await press('Scanner')
    expect(scanner.scan).toHaveBeenCalledOnce()
  })

  it('asks for the format on the same screen, then adds the beer with it', async () => {
    readCode()
    const requests = answerAddition(newBeer, { ...notOwned, format: null })
    renderPage()
    await add()
    expect(screen.getByRole('group', { name: 'Quel format\u00a0?' })).toHaveFocus()
    expect(screen.getByText('Choisis son format.')).toBeInTheDocument()
    expect(requests).toHaveLength(1)
    await chooseCan()
    expect(screen.queryByText('Choisis son format.')).not.toBeInTheDocument()
    await add()
    expect(await findPageOfBeer()).toBeInTheDocument()
    expect(requests[1]?.body).toMatchObject({ format: 'can50' })
  })

  it('does not blame the scanned beer for the unsaved rating of another one', async () => {
    vi.mocked(useBarcodeScanner).mockImplementation((onRead) => {
      useEffect(() => onRead(beerCode()), [onRead])
      return { ...scanner, status: 'read', scan: () => queueMicrotask(() => onRead(beerCode())) }
    })
    stubApi({
      [LOOK_UP]: vi
        .fn()
        .mockReturnValueOnce(Response.json(UNKNOWN_CODE))
        .mockReturnValue(Response.json(notOwned)),
      'PUT /me/collection/factice/rating': refusal(500, 'unexpected'),
    })
    vi.mocked(addBeer).mockResolvedValue({
      ...newBeer,
      beer: {
        ...newBeer.beer,
        ownPhotos: [
          { format: 'bottle33', address: '/api/me/collection/factice/formats/bottle33/photo' },
        ],
      },
    } as never)
    renderPage()
    await sendUnknownBeer()
    await screen.findByRole('heading', { name: 'Du jamais vu' })
    await userEvent.click(document.querySelectorAll('[data-star]')[2] as HTMLElement)
    expect(await screen.findByRole('alert')).toHaveTextContent('Ta note a glissé')
    await press('Scanner')
    expect(await screen.findByRole('heading', { name: 'Nouvelle bière' })).toBeInTheDocument()
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })

  it('shows the level gained on the screen of the scanned beer', async () => {
    readCode()
    answerWith(200, { ...notOwned, gainedTier: 'silver', nextProgress: NEW_LEVEL })
    const { container } = renderPage()
    expect(await screen.findByText('Tu passes au niveau 6')).toBeInTheDocument()
    expect(screen.getByText('Capsule Argent')).toBeInTheDocument()
    expect(screen.getByText(/encore 70 XP/)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Ajouter la bière' })).toBeInTheDocument()
    expect(await axe(container)).toHaveNoViolations()
  })

  it('lets go of the camera for the photo of an unknown beer', async () => {
    readCode()
    answerWith(200, UNKNOWN_CODE)
    renderPage()
    await screen.findByRole('heading', { name: 'Nouveau code' })
    expect(scanner.stop).toHaveBeenCalled()
    await press('Fermer')
    expect(scanner.scan).toHaveBeenCalledOnce()
  })

  it('celebrates a beer that nobody had scanned', async () => {
    vi.mocked(addBeer).mockResolvedValue({
      outcome: 'newBeer',
      beer: ownedBeer({
        name: 'Canular Cerise',
        color: null,
        style: null,
        alcoholByVolume: null,
        ownPhotos: [
          { format: 'bottle33', address: '/api/me/collection/canular/formats/bottle33/photo' },
        ],
      }),
      discovered: false,
      format: 'bottle33',
      isFormatPicked: true,
      beerCount: 20,
      earnedExperience: 10,
      newTraits: newBeer.newTraits,
      experienceGains: EXPERIENCE_GAINS,
      gainedTier: null,
      sentBy: [],
      progress: PROGRESS,
    })
    readCode()
    answerWith(200, UNKNOWN_CODE)
    renderPage()
    await sendUnknownBeer()
    expect(await screen.findByRole('heading', { name: 'Du jamais vu' })).toHaveFocus()
    expect(screen.getByText(/On va vérifier la fiche/)).toBeInTheDocument()
    expect(screen.getByRole('img', { name: 'Bouteille de Canular Cerise' })).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Plus d’actions' })).not.toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Voir la bière' })).toBeInTheDocument()
    expect(vi.mocked(addBeer).mock.lastCall?.[0]).toMatchObject({
      gtin: '02000000000015',
      scanId: expect.any(String),
    })
  })

  it('celebrates an ordinary new beer when a friend entered it in the meantime', async () => {
    vi.mocked(addBeer).mockResolvedValue({
      ...newBeer,
      outcome: 'newBeer',
      beer: ownedBeer({ name: 'Canular Cerise', ownPhotos: [] }),
      format: 'bottle33',
    })
    readCode()
    answerWith(200, UNKNOWN_CODE)
    renderPage()
    await sendUnknownBeer()
    expect(await screen.findByRole('heading', { name: 'Ajoutée !' })).toHaveFocus()
    expect(screen.queryByText(/On va vérifier la fiche/)).not.toBeInTheDocument()
  })

  it('asks a member to check the first beer that they add', async () => {
    readCode()
    answerWith(200, { ...UNKNOWN_CODE, isFirstAddition: true })
    renderPage()
    await sendUnknownBeer()
    expect(screen.getByRole('dialog', { name: 'Tout est juste ?' })).toBeInTheDocument()
    expect(addBeer).not.toHaveBeenCalled()
  })

  it('tries a beer again that the limit refused after its photo', async () => {
    vi.mocked(addBeer).mockResolvedValue({
      outcome: 'limitReached',
      scannedBeer: null,
      waitSeconds: 0,
    })
    readCode()
    answerWith(200, UNKNOWN_CODE)
    renderPage()
    await sendUnknownBeer()
    expect(await screen.findByRole('heading', { name: 'Tout doux !' })).toHaveFocus()
    answerWith(200, newBeer)
    await press('Réessayer')
    expect(await screen.findByRole('heading', { name: 'Ajoutée !' })).toBeInTheDocument()
  })

  it.each(['starting', 'scanning'] as const)(
    'stops the camera when a code is typed while it is %s',
    async (status) => {
      vi.mocked(useBarcodeScanner).mockReturnValue({ ...scanner, status })
      renderPage()
      await press('Taper le code')
      expect(scanner.stop).toHaveBeenCalledOnce()
    },
  )

  it('forgets the typed code when the member goes back before the answer', async () => {
    renderPage()
    const answer = heldAnswer()
    stubApi({ [LOOK_UP]: () => answer.promise })
    await typeCode()
    await press('Retour')
    await act(async () => answer.release(Response.json(notOwned)))
    expect(screen.queryByRole('heading', { name: 'Nouvelle bière' })).not.toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Lancer la caméra' })).toBeInTheDocument()
  })

  it('leaves the camera alone while it looks for the code of a photo', async () => {
    vi.mocked(useBarcodeScanner).mockReturnValue({
      ...scanner,
      status: 'error',
      error: 'camera-denied',
    })
    vi.mocked(readPhoto).mockResolvedValue(beerCode())
    neverAnswer()
    renderPage()
    await userEvent.upload(
      screen.getByLabelText('Prendre le code en photo'),
      new File(['x'], 'code.jpg', { type: 'image/jpeg' }),
    )
    await vi.waitFor(() => expect(fetch).toHaveBeenCalledOnce())
    await press('Réessayer')
    expect(scanner.start).not.toHaveBeenCalled()
  })

  it('looks for a code typed by hand', async () => {
    renderPage()
    const requests = answerWith(200, notOwned)
    await typeCode()
    expect(await screen.findByRole('heading', { name: 'Nouvelle bière' })).toBeInTheDocument()
    expect(requests.map(({ route }) => route)).toEqual([LOOK_UP])
  })

  it('keeps the typed code on screen while it looks for the beer', async () => {
    renderPage()
    neverAnswer()
    await typeCode()
    expect(screen.getByRole('button', { name: 'Valider le code' })).toHaveAttribute(
      'aria-busy',
      'true',
    )
  })

  it('stops the camera while a code is typed, then films again', async () => {
    vi.mocked(useBarcodeScanner).mockReturnValue({ ...scanner, status: 'scanning' })
    renderPage()
    vi.mocked(useBarcodeScanner).mockReturnValue({ ...scanner, status: 'stopped' })
    await press('Taper le code')
    expect(scanner.stop).toHaveBeenCalledOnce()
    await press('Retour')
    expect(scanner.scan).toHaveBeenCalledOnce()
  })

  it('reads the code on a photo when the camera is blocked', async () => {
    vi.mocked(useBarcodeScanner).mockReturnValue({
      ...scanner,
      status: 'error',
      error: 'camera-denied',
    })
    vi.mocked(readPhoto).mockResolvedValue(beerCode())
    answerWith(200, notOwned)
    renderPage()
    await userEvent.upload(
      screen.getByLabelText('Prendre le code en photo'),
      new File(['code'], 'code.jpg', { type: 'image/jpeg' }),
    )
    expect(await screen.findByRole('heading', { name: 'Nouvelle bière' })).toBeInTheDocument()
  })

  it('offers to type the code first when the phone cannot read any', () => {
    vi.mocked(useBarcodeScanner).mockReturnValue({
      ...scanner,
      status: 'error',
      error: 'reader-failed',
    })
    renderPage()
    expect(screen.getAllByRole('button').map(({ textContent }) => textContent)).toEqual([
      'Taper le code',
      'Prendre le code en photo',
      'Réessayer',
      '',
    ])
  })

  it('says when there is no network instead of waiting forever', async () => {
    onlineManager.setOnline(false)
    readCode()
    answerWith(200, {})
    renderPage()
    expect(await screen.findByRole('heading', { name: 'Pas de réseau' })).toBeInTheDocument()
    expect(screen.queryByRole('status')).not.toBeInTheDocument()
  })

  it('translates the error code of the server', async () => {
    readCode()
    answerWith(400, { status: 400, code: 'invalidGtin' })
    renderPage({ language: 'en' })
    expect(await screen.findByRole('alert')).toHaveTextContent('This barcode isn’t valid.')
  })

  it('does not mistake a missing route for a missing beer', async () => {
    readCode()
    answerWith(404, null)
    renderPage()
    expect(await screen.findByRole('alert')).toHaveTextContent('Le serveur nous ignore')
  })

  it('says when the server is down', async () => {
    readCode()
    answerWith(500, {})
    renderPage()
    expect(await screen.findByRole('alert')).toHaveTextContent('Le serveur nous ignore')
  })

  it('keeps a short title when the phone called too often', async () => {
    readCode()
    answerWith(429, { status: 429, code: 'tooManyCalls' })
    renderPage()
    expect(await screen.findByRole('heading', { name: 'On a tout renversé' })).toBeInTheDocument()
    expect(screen.getByRole('alert')).toHaveTextContent('Attends quelques secondes')
  })

  it('reads the code of a simulation without the camera', async () => {
    const requests = stubApi({})
    startSimulation({
      path: '/app/scan',
      scannedCode: toGtin('2000000000015', 'ean_13'),
      answers: { 'GET /codes/{gtin}': answering({ outcome: 'pack' }) },
    })
    renderPage()
    expect(await screen.findByRole('heading', { name: 'Bien tenté !' })).toBeInTheDocument()
    expect(scanner.stop).toHaveBeenCalled()
    expect(requests).toEqual([])
  })
})
