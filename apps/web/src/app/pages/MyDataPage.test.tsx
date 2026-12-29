import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { strFromU8, unzipSync } from 'fflate'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { axe } from 'vitest-axe'
import { collectionOf, ownedBeer } from '@/features/collection/testBeers'
import { ownedExtra } from '@/features/extras/testExtras'
import { keepLanguageChoice, type Language } from '@/shared/i18n/languages'
import { loadPageTexts } from '@/shared/i18n/pageTexts'
import { saveFile } from '@/shared/saveFile'
import { refusal, SAMPLE_PROFILE, stubApi } from '@/shared/test/answers'
import { removeVibrator, stubVibrator } from '@/shared/test/vibrator'
import { withApp } from '@/shared/test/withApp'
import { MyDataPage } from './MyDataPage'

vi.mock('@/shared/saveFile', () => ({ saveFile: vi.fn(() => Promise.resolve(true)) }))

const ANSWERS = {
  'GET /me': () => Response.json(SAMPLE_PROFILE),
  'GET /me/collection': () =>
    Response.json(
      collectionOf(
        ownedBeer({ id: 'one', name: 'Songe Creux', rating: 4 }),
        ownedBeer({ id: 'two', name: 'Pipeau' }),
      ),
    ),
  'GET /me/extras': () => Response.json([]),
}

async function openPage(language: Language = 'fr') {
  keepLanguageChoice(language)
  const router = createMemoryRouter([{ path: '/', loader: loadPageTexts, Component: MyDataPage }])
  const view = render(withApp(<RouterProvider router={router} />, language))
  await screen.findByRole('heading', { level: 1 })
  return view
}

const download = async () =>
  userEvent.click(await screen.findByRole('button', { name: /^(?:Télécharger|Download)$/ }))

const savedFile = () => vi.mocked(saveFile).mock.lastCall?.[0]

async function textsIn(file: File | undefined): Promise<string> {
  const parts = unzipSync(new Uint8Array((await file?.arrayBuffer()) ?? []))
  return strFromU8(parts['xl/sharedStrings.xml'] ?? new Uint8Array())
}

describe('MyDataPage', () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['Date'], now: new Date('2026-12-28T15:00:00') })
    stubApi(ANSWERS)
  })

  afterEach(() => {
    vi.useRealTimers()
    vi.unstubAllGlobals()
    vi.clearAllMocks()
    localStorage.clear()
    removeVibrator()
  })

  it('says what the file holds', async () => {
    const { container } = await openPage()
    const list = await screen.findByRole('list', { name: 'Dans le fichier' })
    expect(list).toHaveTextContent(
      /Ton profil.*Adrien.*Ta collection.*2 bières.*Tes notes, tes cœurs et tes goûts.*1 bière/,
    )
    expect(await axe(container)).toHaveNoViolations()
  })

  it('counts my cans without beer once I have one', async () => {
    stubApi({ ...ANSWERS, 'GET /me/extras': () => Response.json([ownedExtra('Turbo Mouette')]) })
    await openPage()
    const list = await screen.findByRole('list', { name: 'Dans le fichier' })
    expect(list).toHaveTextContent(/Tes canettes sans bière.*1 hors-\u2060série/)
  })

  it('downloads a workbook with the date of the day', async () => {
    const vibrator = stubVibrator()
    await openPage()
    await download()
    expect(savedFile()?.name).toBe('decaps-2026-12-28.xlsx')
    expect(savedFile()?.type).toContain('spreadsheetml')
    expect(await textsIn(savedFile())).toMatch(/Adrien.*Songe Creux.*Pipeau/)
    await waitFor(() => expect(vibrator).toHaveBeenCalledTimes(1))
  })

  it('stays still when the member gives up', async () => {
    vi.mocked(saveFile).mockResolvedValueOnce(false)
    const vibrator = stubVibrator()
    await openPage()
    await download()
    expect(vibrator).not.toHaveBeenCalled()
  })

  it('shares once, even when the button is touched again meanwhile', async () => {
    const closings: ((shared: boolean) => void)[] = []
    vi.mocked(saveFile).mockReturnValueOnce(new Promise((resolve) => closings.push(resolve)))
    await openPage()
    await download()
    await userEvent.click(screen.getByRole('button', { name: /Télécharger|Chargement/ }))
    expect(saveFile).toHaveBeenCalledTimes(1)
    closings[0]?.(true)
    await download()
    expect(saveFile).toHaveBeenCalledTimes(2)
  })

  it('speaks English, in the file too', async () => {
    await openPage('en')
    await download()
    expect(await textsIn(savedFile())).toMatch(/Username.*Rating out of 5/)
  })

  it('downloads the profile of a member without a beer', async () => {
    stubApi({ ...ANSWERS, 'GET /me/collection': () => Response.json(collectionOf()) })
    await openPage()
    await download()
    expect(await textsIn(savedFile())).toContain('Adrien')
  })

  it('offers to try again when the data cannot be read', async () => {
    stubApi({ ...ANSWERS, 'GET /me/collection': refusal(400, 'unexpected') })
    await openPage()
    const retry = await screen.findByRole('button', { name: 'Réessayer' })
    expect(screen.queryByRole('button', { name: 'Télécharger' })).not.toBeInTheDocument()
    stubApi(ANSWERS)
    await userEvent.click(retry)
    expect(await screen.findByRole('button', { name: 'Télécharger' })).toBeInTheDocument()
  })
})
