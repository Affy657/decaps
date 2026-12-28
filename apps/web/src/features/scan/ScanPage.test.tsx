import { onlineManager, QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { act, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { axe } from 'vitest-axe'
import { useEffect } from 'react'
import { toGtin, type Gtin } from '@/shared/domain/gtin'
import { addBeer, searchBeers } from '@/features/identify/additionApi'
import { shrinkPhoto } from '@/features/identify/shrinkPhoto'
import { useBeerCamera } from '@/features/identify/useBeerCamera'
import type { Collection } from '@/features/collection/collectedBeer'
import { COLLECTION_KEY } from '@/features/collection/collectionCache'
import { EXPERIENCE_GAINS, ownedBeer } from '@/features/collection/testBeers'
import type { Language } from '@/shared/i18n/languages'
import { PROFILE_KEY } from '@/shared/api/queryClient'
import { heldAnswer, SAMPLE_PROFILE, stubApi } from '@/shared/test/answers'
import { removeVibrator, stubVibrator } from '@/shared/test/vibrator'
import { withTexts } from '@/shared/test/withTexts'
import { ScanPage } from './ScanPage'
import { readPhoto } from './readPhoto'
import type { ScannedCode } from './scannedCode'
import { useBarcodeScanner } from './useBarcodeScanner'

vi.mock('./useBarcodeScanner')
vi.mock('./readPhoto')
vi.mock('@/features/identify/additionApi')
vi.mock('@/features/identify/shrinkPhoto')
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
const answerWith = (status: number, body: unknown) =>
  stubApi({ [SCANS]: () => Response.json(body, { status }) })
const neverAnswer = () => stubApi({ [SCANS]: () => new Promise<Response>(() => undefined) })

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

type Visit = {
  readonly language?: Language
  readonly isAdmin?: boolean
  readonly from?: string
}

function renderPage({ language, isAdmin = false, from = '/' }: Visit = {}) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } })
  client.setQueryData(PROFILE_KEY, { ...SAMPLE_PROFILE, isAdmin })
  const router = createMemoryRouter(
    [
      { path: '/', Component: ScanPage },
      { path: '/app/collection', element: 'The collection' },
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

async function typeCode() {
  await press('Taper le code')
  await userEvent.type(screen.getByRole('textbox'), '2000000000015')
  await press('Valider le code')
}

const keptBeers = (client: QueryClient) =>
  client.getQueryData<Collection>(COLLECTION_KEY)?.beers.map(({ id }) => id)

async function sendUnknownBeer() {
  URL.createObjectURL = () => 'blob:photo'
  vi.mocked(shrinkPhoto).mockResolvedValue(new Blob(['photo']))
  vi.mocked(searchBeers).mockResolvedValue([])
  await screen.findByRole('heading', { name: 'Nouveau code' })
  await press('Prendre la photo')
  await userEvent.type(await screen.findByLabelText('Nom de la bière'), 'Canular Cerise')
  await press('Format Choisir')
  await userEvent.click(screen.getByRole('radio', { name: '33 cl Bouteille' }))
  await press('Valider ce format')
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
    answerWith(200, { outcome: 'unknownCode' })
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
    answerWith(200, { outcome: 'unknownCode' })
    renderPage()
    expect(await screen.findByText('2 000000 000022')).toBeInTheDocument()
  })

  it('moves the focus to the title of the result', async () => {
    readCode()
    answerWith(200, { outcome: 'unknownCode' })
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

  it('adds the scanned beer to the collection', async () => {
    readCode()
    const requests = answerWith(200, newBeer)
    const { client } = renderPage()
    client.setQueryData(COLLECTION_KEY, { beers: [], progress: PROGRESS })
    expect(await screen.findByRole('heading', { name: 'Nouvelle bière' })).toHaveFocus()
    expect(keptBeers(client)).toEqual(['factice'])
    expect(screen.getByRole('heading', { name: 'La Factice Blonde' })).toBeInTheDocument()
    expect(requests).toEqual([
      {
        route: SCANS,
        body: { scanId: expect.any(String), gtin: '02000000000015', format: null },
      },
    ])
  })

  it('drops a scan that waited for the network, once another one is started', async () => {
    readCode()
    onlineManager.setOnline(false)
    const requests = answerWith(200, newBeer)
    const { client } = renderPage()
    await userEvent.click(await screen.findByRole('button', { name: 'Scanner une autre bière' }))
    onlineManager.setOnline(true)
    await client.resumePausedMutations()
    expect(requests).toEqual([])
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
      [SCANS]: () => Response.json(newBeer),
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
    const failures = answerWith(500, {})
    renderPage()
    await screen.findByRole('alert')
    const successes = answerWith(200, newBeer)
    await userEvent.click(screen.getByRole('button', { name: 'Réessayer' }))
    await screen.findByRole('heading', { name: 'Nouvelle bière' })
    expect(successes[0]?.body).toEqual(failures[0]?.body)
  })

  it('celebrates a new format of a beer already there', async () => {
    readCode()
    answerWith(200, {
      outcome: 'newFormat',
      beer: ownedBeer({
        id: 'factice',
        name: 'La Factice Blonde',
        formats: [
          {
            format: 'bottle33',
            volumeCentiliters: 33,
            addedAt: '2026-11-12T20:00:00Z',
            correctableCode: null,
          },
          {
            format: 'can50',
            volumeCentiliters: 50,
            addedAt: '2026-12-24T20:00:00Z',
            correctableCode: null,
          },
        ],
      }),
      format: 'can50',
      isFormatPicked: false,
      earnedExperience: 5,
      progress: PROGRESS,
    })
    renderPage()
    expect(await screen.findByRole('heading', { name: 'Nouveau format' })).toHaveFocus()
    expect(screen.getByText('+5 XP')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Voir sa fiche' })).toHaveAttribute(
      'href',
      '/app/collection/factice',
    )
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
    const { client } = renderPage()
    client.setQueryData(COLLECTION_KEY, { beers: [], progress: PROGRESS })
    expect(await screen.findByRole('heading', { name: 'Tu l’as déjà' })).toHaveFocus()
    expect(keptBeers(client)).toEqual(['postiche'])
    expect(screen.getByText('Scannée le 12 novembre 2026')).toBeInTheDocument()
    expect(screen.getByText('2,5')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Voir sa fiche' })).toHaveAttribute(
      'href',
      '/app/collection/postiche',
    )
    await press('Pas la bonne ?')
    expect(screen.getByText(/Ce code donne La Factice Blonde/)).toBeInTheDocument()
  })

  it('lets the member dispute the beer of the code', async () => {
    vi.mocked(searchBeers).mockResolvedValue([])
    readCode()
    stubApi({
      [SCANS]: () => Response.json(newBeer),
      'POST /codes/02000000000015/claims': () => new Response(null, { status: 204 }),
    })
    const { client } = renderPage()
    client.setQueryData(COLLECTION_KEY, { beers: [], progress: PROGRESS })
    await screen.findByRole('heading', { name: 'Nouvelle bière' })
    await press('Pas la bonne ?')
    expect(screen.queryByRole('heading', { name: 'Nouvelle bière' })).not.toBeInTheDocument()
    await userEvent.type(screen.getByLabelText('Nom de la bière'), 'Bobard Triple')
    await press('Envoyer')
    await screen.findByRole('heading', { name: 'C’est noté' })
    expect(client.getQueryState(COLLECTION_KEY)?.isInvalidated).toBe(true)
    await press('Scanner une autre')
    expect(scanner.scan).toHaveBeenCalledOnce()
  })

  it('lets the member correct the format that they picked', async () => {
    readCode()
    const requests = stubApi({
      [SCANS]: () => Response.json({ ...newBeer, isFormatPicked: true }),
      'PUT /codes/02000000000015/format': () => new Response(null, { status: 204 }),
    })
    const { client } = renderPage()
    client.setQueryData(COLLECTION_KEY, { beers: [], progress: PROGRESS })
    await screen.findByRole('heading', { name: 'Nouvelle bière' })
    await press('Changer le format')
    expect(screen.getByRole('heading', { name: 'Quel format ?' })).toHaveFocus()
    await userEvent.click(screen.getByRole('radio', { name: /50\s*cl.*Canette/ }))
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
    answerWith(200, newBeer)
    renderPage()
    await screen.findByRole('heading', { name: 'Nouvelle bière' })
    expect(screen.queryByRole('button', { name: 'Changer le format' })).not.toBeInTheDocument()
  })

  it('keeps the rating given before a dispute that is given up', async () => {
    readCode()
    stubApi({
      [SCANS]: () => Response.json(newBeer),
      'PUT /me/collection/factice/like': () => new Response(null, { status: 204 }),
    })
    renderPage()
    await userEvent.click(await screen.findByRole('button', { name: 'Aimer cette bière' }))
    await press('Pas la bonne ?')
    await press('Retour')
    expect(screen.getByRole('heading', { name: 'Nouvelle bière' })).toHaveFocus()
    expect(screen.getByRole('button', { name: 'Aimer cette bière' })).toHaveAttribute(
      'aria-pressed',
      'true',
    )
  })

  it('refuses a pack', async () => {
    readCode()
    answerWith(200, { outcome: 'pack' })
    const vibrator = stubVibrator()
    renderPage()
    expect(await screen.findByRole('heading', { name: 'Les packs ne comptent pas' })).toHaveFocus()
    expect(vibrator).toHaveBeenCalledOnce()
    await userEvent.click(screen.getByRole('button', { name: 'Scanner une bière' }))
    expect(scanner.scan).toHaveBeenCalledOnce()
  })

  it('leaves a beer out once the limit is reached, then offers to try again', async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true })
    readCode()
    const refused = answerWith(200, LIMIT_REACHED)
    const vibrator = stubVibrator()
    const { client, container } = renderPage()
    client.setQueryData(COLLECTION_KEY, { beers: [], progress: PROGRESS })
    expect(await screen.findByRole('heading', { name: 'Pas encore ajoutée' })).toHaveFocus()
    expect(vibrator).toHaveBeenCalled()
    expect(screen.getByRole('heading', { name: 'La Factice Blonde' })).toBeInTheDocument()
    expect(screen.getByText('Prochain ajout dans 1 h 05 min')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Réessayer' })).not.toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Voir sa fiche' })).toHaveAttribute(
      'href',
      '/app/collection/factice',
    )
    expect(keptBeers(client)).toEqual([])
    expect(await axe(container)).toHaveNoViolations()

    await act(() => vi.advanceTimersByTimeAsync(3_900_000))
    const added = answerWith(200, newBeer)
    await userEvent.click(screen.getByRole('button', { name: 'Réessayer' }))
    expect(await screen.findByRole('heading', { name: 'Nouvelle bière' })).toBeInTheDocument()
    expect(added[0]?.body).toEqual(refused[0]?.body)
    vi.useRealTimers()
  })

  it('says how many beers the collection takes', async () => {
    readCode()
    answerWith(200, LIMIT_REACHED)
    renderPage()
    await userEvent.click(
      await screen.findByRole('button', { name: 'En savoir plus : Limite d’ajouts' }),
    )
    expect(screen.getByText(/5 nouvelles bières en 10 minutes/)).toBeInTheDocument()
  })

  it.each([
    { scannedBeer: null, sheets: 0 },
    { scannedBeer: { ...LIMIT_REACHED.scannedBeer, format: null }, sheets: 1 },
  ])('shows the code when no picture suits the refused beer', async ({ scannedBeer, sheets }) => {
    readCode()
    answerWith(200, { ...LIMIT_REACHED, scannedBeer, waitSeconds: 480 })
    renderPage()
    expect(await screen.findByRole('heading', { name: 'Pas encore ajoutée' })).toHaveFocus()
    expect(screen.getByText('Prochain ajout dans 8 min')).toBeInTheDocument()
    expect(screen.queryAllByRole('link', { name: 'Voir sa fiche' })).toHaveLength(sheets)
    await press('Scanner une autre')
    expect(scanner.scan).toHaveBeenCalledOnce()
  })

  it('asks for the format, then adds the beer with it', async () => {
    readCode()
    const questions = answerWith(200, {
      outcome: 'formatNeeded',
      beerId: 'factice',
      beerName: 'La Factice Blonde',
    })
    const { container } = renderPage()
    expect(await screen.findByRole('heading', { name: 'Quel format ?' })).toHaveFocus()
    expect(screen.getAllByRole('radio')).toHaveLength(19)
    expect(await axe(container)).toHaveNoViolations()
    await userEvent.click(screen.getByRole('radio', { name: '50 cl Canette' }))
    const answers = answerWith(200, newBeer)
    await userEvent.click(screen.getByRole('button', { name: 'Valider ce format' }))
    expect(await screen.findByRole('heading', { name: 'Nouvelle bière' })).toBeInTheDocument()
    expect(answers[0]?.body).toEqual({ ...(questions[0]?.body as object), format: 'can50' })
  })

  it('waits for a choice before it offers to confirm', async () => {
    readCode()
    answerWith(200, { outcome: 'formatNeeded', beerId: 'factice', beerName: 'La Factice Blonde' })
    renderPage()
    await screen.findByRole('heading', { name: 'Quel format ?' })
    expect(screen.queryByRole('button', { name: 'Valider ce format' })).not.toBeInTheDocument()
    const vibrator = stubVibrator()
    await userEvent.click(screen.getByRole('radio', { name: '50 cl Canette' }))
    expect(vibrator).toHaveBeenCalledOnce()
    expect(screen.getByRole('button', { name: 'Valider ce format' })).toBeInTheDocument()
  })

  it('shows the level gained once the beer was celebrated', async () => {
    readCode()
    answerWith(200, { ...newBeer, progress: NEW_LEVEL })
    const { container } = renderPage()
    await userEvent.click(await screen.findByRole('button', { name: 'Voir mon niveau' }))
    expect(screen.getByRole('heading', { name: 'Niveau gagné' })).toHaveFocus()
    expect(screen.getByRole('heading', { name: 'Tu passes au niveau 6' })).toBeInTheDocument()
    expect(screen.getByText('Encore 70 XP avant le niveau 7.')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Voir ma collection' })).toBeInTheDocument()
    expect(await axe(container)).toHaveNoViolations()
  })

  it('lets go of the camera for the photo of an unknown beer', async () => {
    readCode()
    answerWith(200, { outcome: 'unknownCode' })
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
        photo: '/api/me/collection/canular/photo',
      }),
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
    const scans = answerWith(200, { outcome: 'unknownCode' })
    renderPage()
    await sendUnknownBeer()
    expect(await screen.findByRole('heading', { name: 'Du jamais vu' })).toHaveFocus()
    expect(screen.getByText(/On vérifie sa fiche/)).toBeInTheDocument()
    expect(screen.getByRole('img', { name: 'Bouteille de Canular Cerise' })).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Pas la bonne ?' })).not.toBeInTheDocument()
    expect(scans[0]?.body).toMatchObject({
      scanId: vi.mocked(addBeer).mock.lastCall?.[0].scanId,
    })
  })

  it('tries a beer again that the limit refused after its photo', async () => {
    vi.mocked(addBeer).mockResolvedValue({
      outcome: 'limitReached',
      scannedBeer: null,
      waitSeconds: 0,
    })
    readCode()
    answerWith(200, { outcome: 'unknownCode' })
    renderPage()
    await sendUnknownBeer()
    expect(await screen.findByRole('heading', { name: 'Pas encore ajoutée' })).toHaveFocus()
    answerWith(200, newBeer)
    await press('Réessayer')
    expect(await screen.findByRole('heading', { name: 'Nouvelle bière' })).toBeInTheDocument()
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
    const { client } = renderPage()
    client.setQueryData(COLLECTION_KEY, { beers: [], progress: PROGRESS })
    const answer = heldAnswer()
    stubApi({ [SCANS]: () => answer.promise })
    await typeCode()
    await press('Retour')
    answer.release(Response.json(newBeer))
    await vi.waitFor(() => expect(keptBeers(client)).toEqual(['factice']))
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
    const requests = answerWith(200, newBeer)
    await typeCode()
    expect(await screen.findByRole('heading', { name: 'Nouvelle bière' })).toBeInTheDocument()
    expect(requests[0]?.body).toMatchObject({ gtin: '02000000000015' })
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
    answerWith(200, newBeer)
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
    expect(await screen.findByRole('alert')).toHaveTextContent('This barcode is not valid.')
  })

  it('does not mistake a missing route for a missing beer', async () => {
    readCode()
    answerWith(404, null)
    renderPage()
    expect(await screen.findByRole('alert')).toHaveTextContent('Le serveur ne répond pas')
  })

  it('says when the server is down', async () => {
    readCode()
    answerWith(500, {})
    renderPage()
    expect(await screen.findByRole('alert')).toHaveTextContent('Le serveur ne répond pas')
  })

  it('lets the admin simulate a new beer without keeping anything', async () => {
    vi.mocked(useBarcodeScanner).mockReturnValue({ ...scanner, status: 'scanning' })
    const requests = stubApi({})
    const { client, container } = renderPage({ isAdmin: true })
    client.setQueryData(COLLECTION_KEY, { beers: [], progress: PROGRESS })
    await press('Simuler une nouvelle bière')
    expect(scanner.stop).toHaveBeenCalledOnce()
    expect(screen.getByRole('heading', { name: 'Nouvelle bière' })).toHaveFocus()
    expect(container.querySelector('.curtain')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Pas la bonne ?' })).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Fermer' })).not.toBeInTheDocument()
    await press('Aimer cette bière')
    expect(screen.getByRole('button', { name: 'Aimer cette bière' })).toHaveAttribute(
      'aria-pressed',
      'true',
    )
    expect(await axe(container)).toHaveNoViolations()
    expect(client.getMutationCache().getAll()).toEqual([])
    expect(requests).toEqual([])
    expect(keptBeers(client)).toEqual([])
  })

  it('films again after a simulation', async () => {
    renderPage({ isAdmin: true })
    await press('Simuler une nouvelle bière')
    await press('Scanner une autre')
    expect(screen.queryByRole('heading', { name: 'Nouvelle bière' })).not.toBeInTheDocument()
    expect(scanner.scan).toHaveBeenCalledOnce()
  })

  it('does not offer a simulation while a scanned beer is on its way', async () => {
    readCode()
    neverAnswer()
    renderPage({ isAdmin: true })
    await waitFor(() =>
      expect(screen.queryByRole('button', { name: 'Simuler une nouvelle bière' })).toBeNull(),
    )
  })

  it('keeps the simulation away from the other members', () => {
    renderPage()
    expect(screen.queryByRole('button', { name: 'Simuler une nouvelle bière' })).toBeNull()
  })
})
