import { onlineManager, QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes } from 'react-router'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { toGtin } from '@/shared/domain/gtin'
import type { Language } from '@/shared/i18n/languages'
import { withTexts } from '@/shared/test/withTexts'
import { ScanPage } from './ScanPage'
import { useBarcodeScanner } from './useBarcodeScanner'

vi.mock('./useBarcodeScanner')

const scanner = {
  videoRef: { current: null },
  status: 'idle',
  error: null,
  gtin: null,
  start: vi.fn(),
  scan: vi.fn(),
} satisfies ReturnType<typeof useBarcodeScanner>

const readCode = (code = '2000000000015') =>
  vi.mocked(useBarcodeScanner).mockReturnValue({
    ...scanner,
    status: 'read',
    gtin: toGtin(code, 'ean_13'),
  })

const answerWith = (status: number, body: unknown) =>
  vi.stubGlobal(
    'fetch',
    vi.fn(() =>
      Promise.resolve(
        new Response(body === null ? null : JSON.stringify(body), {
          status,
          headers: { 'Content-Type': 'application/json' },
        }),
      ),
    ),
  )

function renderPage(language?: Language) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } })
  return render(
    withTexts(
      <QueryClientProvider client={client}>
        <MemoryRouter>
          <Routes>
            <Route path="/" element={<ScanPage />} />
            <Route path="/collection" element="The collection" />
          </Routes>
        </MemoryRouter>
      </QueryClientProvider>,
      language,
    ),
  )
}

describe('ScanPage', () => {
  beforeEach(() => {
    vi.mocked(useBarcodeScanner).mockReturnValue(scanner)
  })

  afterEach(() => {
    onlineManager.setOnline(true)
    vi.unstubAllGlobals()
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

  it('leaves the result without a way to close it', async () => {
    readCode()
    answerWith(404, { code: 'unknownGtin' })
    renderPage()
    await screen.findByRole('heading', { level: 1 })
    expect(screen.queryByRole('button', { name: 'Fermer' })).not.toBeInTheDocument()
  })

  it('speaks English on an English phone', () => {
    renderPage('en')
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
    vi.stubGlobal(
      'fetch',
      vi.fn(() => new Promise<Response>(() => undefined)),
    )
    renderPage()
    expect(screen.getByRole('status', { name: 'Chargement' })).toBeInTheDocument()
  })

  it('asks the server again after a failure', async () => {
    readCode()
    answerWith(500, {})
    renderPage()
    await screen.findByRole('alert')
    answerWith(404, { status: 404, code: 'unknownGtin' })
    await userEvent.click(screen.getByRole('button', { name: 'Réessayer' }))
    expect(
      await screen.findByRole('heading', { name: 'Cette bière n’est pas encore au catalogue' }),
    ).toBeInTheDocument()
  })

  it('stays on the problem while it asks again', async () => {
    readCode()
    answerWith(400, { status: 400, code: 'invalidGtin' })
    renderPage()
    await screen.findByRole('alert')
    vi.stubGlobal(
      'fetch',
      vi.fn(() => new Promise<Response>(() => undefined)),
    )
    await userEvent.click(screen.getByRole('button', { name: 'Réessayer' }))
    expect(screen.getByRole('button', { name: 'Réessayer' })).toHaveAttribute('aria-busy', 'true')
    expect(screen.getByRole('alert')).toHaveTextContent('Ce code-barres n’est pas valide')
  })

  it('shows the code it read when the beer is unknown', async () => {
    readCode('2000000000022')
    answerWith(404, { status: 404, code: 'unknownGtin' })
    renderPage()
    expect(await screen.findByText('2 000000 000022')).toBeInTheDocument()
  })

  it('moves the focus to the title of the result', async () => {
    readCode()
    answerWith(404, { status: 404, code: 'unknownGtin' })
    renderPage()
    expect(
      await screen.findByRole('heading', { name: 'Cette bière n’est pas encore au catalogue' }),
    ).toHaveFocus()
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
    expect(screen.getByText('Vise le code-barres')).toBeInTheDocument()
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

  it('shows the beer of a known code', async () => {
    readCode()
    answerWith(200, {
      id: 'la-factice-blonde',
      name: 'La Factice Blonde',
      brand: 'La Factice',
      variant: 'Blonde',
      style: 'abbey',
      color: 'blonde',
      alcoholByVolume: 6.6,
      container: 'bottle33',
      volumeCentiliters: 33,
      labelColor: '#f4e7c8',
      capColor: '#5a1520',
    })
    renderPage()
    expect(await screen.findByRole('heading', { name: 'Nouvelle bière' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'La Factice Blonde' })).toBeInTheDocument()
  })

  it('says when a code is not in the catalog', async () => {
    readCode()
    answerWith(404, { status: 404, code: 'unknownGtin' })
    renderPage()
    expect(
      await screen.findByRole('heading', { name: 'Cette bière n’est pas encore au catalogue' }),
    ).toBeInTheDocument()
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
    renderPage('en')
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
})
