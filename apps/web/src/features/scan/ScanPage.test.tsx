import { onlineManager, QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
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

const readCode = () =>
  vi.mocked(useBarcodeScanner).mockReturnValue({
    ...scanner,
    status: 'read',
    gtin: toGtin('2000000000015', 'ean_13'),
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
        <ScanPage />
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

  it('speaks English on an English phone', () => {
    renderPage('en')
    expect(screen.getByRole('heading', { name: 'Scan a beer' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Start the camera' })).toBeInTheDocument()
  })

  it('explains a camera error', () => {
    vi.mocked(useBarcodeScanner).mockReturnValue({
      ...scanner,
      status: 'error',
      error: 'camera-denied',
    })
    renderPage()
    expect(screen.getByRole('alert')).toHaveTextContent('Autorise la caméra pour scanner.')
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
    expect(screen.getByRole('status')).toBeInTheDocument()
  })

  it('says where to aim while scanning', () => {
    vi.mocked(useBarcodeScanner).mockReturnValue({ ...scanner, status: 'scanning' })
    renderPage()
    expect(screen.getByText('Vise le code-barres')).toBeInTheDocument()
  })

  it('offers to scan another beer', async () => {
    readCode()
    answerWith(404, null)
    renderPage()
    await userEvent.click(screen.getByRole('button', { name: 'Scanner une autre bière' }))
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
    expect(await screen.findByRole('heading', { name: 'La Factice Blonde' })).toBeInTheDocument()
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
