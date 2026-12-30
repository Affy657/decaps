import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { axe } from 'vitest-axe'
import type { SecondCheck } from '@/shared/api/client'
import { keepLanguageChoice } from '@/shared/i18n/languages'
import { loadPageTexts } from '@/shared/i18n/pageTexts'
import { refusal, stubApi } from '@/shared/test/answers'
import { withApp } from '@/shared/test/withApp'
import { clickButton } from './clickButton'
import { SecondCheckGate } from './SecondCheckGate'
import { secondCheckWith } from './testReviews'

const CODES = ['ABCDE-23456', 'FGHJK-78923']
const KEY = { secret: 'TESTTESTTESTTEST', address: 'otpauth://totp/Decaps:Adrien?secret=TEST' }
const neverAnswered = () => new Promise<Response>(() => undefined)
const done = () => new Response(null, { status: 204 })

const ClosedAdmin = () => (
  <SecondCheckGate>
    <h1>L’admin</h1>
  </SecondCheckGate>
)

function openGate(first: SecondCheck, answers: Parameters<typeof stubApi>[0] = {}) {
  keepLanguageChoice('fr')
  let state = first
  const opening =
    (answer: (request: Request) => Response | Promise<Response>) => async (request: Request) => {
      const response = await answer(request)
      if (response.ok) state = secondCheckWith()
      return response
    }
  const requests = stubApi({
    'GET /admin/second-check': () => Response.json(state),
    'POST /admin/second-check/key': () => Response.json(KEY),
    'PUT /admin/second-check/key': opening(() => Response.json({ codes: CODES })),
    'POST /admin/second-check/proofs': opening(answers.proof ?? done),
    ...answers,
  })
  const router = createMemoryRouter([{ path: '/', loader: loadPageTexts, Component: ClosedAdmin }])
  return { requests, ...render(withApp(<RouterProvider router={router} />)) }
}

const sent = (requests: ReturnType<typeof stubApi>, name: string) =>
  requests.filter(({ route }) => route === name).map(({ body }) => body)

const CLOSED = secondCheckWith({ isOpen: false })
const NOT_SET_UP = secondCheckWith({ isSetUp: false, isOpen: false, recoveryCodesLeft: 0 })
const admin = () => screen.findByRole('heading', { name: 'L’admin' })

describe('SecondCheckGate', () => {
  afterEach(() => vi.unstubAllGlobals())

  it('lets the admin in while the proof lasts', async () => {
    openGate(secondCheckWith())
    expect(await admin()).toBeInTheDocument()
  })

  it('draws the admin, not the check, until it knows which one comes', async () => {
    openGate(CLOSED, { 'GET /admin/second-check': neverAnswered })
    expect(await screen.findByRole('heading', { name: 'À faire' })).toBeInTheDocument()
    expect(screen.getByRole('status')).toHaveTextContent('Chargement')
    expect(screen.queryByText('Deuxième vérification')).not.toBeInTheDocument()
  })

  it('asks for the code of the app, and opens at its sixth digit', async () => {
    const { requests, container } = openGate(CLOSED)
    const field = await screen.findByLabelText('Code de ton appli')
    expect(field).toHaveFocus()
    expect(await axe(container)).toHaveNoViolations()
    expect(screen.queryByRole('heading', { name: 'L’admin' })).not.toBeInTheDocument()
    await userEvent.type(field, '12a3 456')
    expect(await admin()).toBeInTheDocument()
    expect(sent(requests, 'POST /admin/second-check/proofs')).toEqual([{ code: '123456' }])
  })

  it('opens with a recovery code when the phone is lost', async () => {
    const { requests } = openGate(CLOSED)
    await clickButton('Utiliser un code de secours')
    await userEvent.type(screen.getByLabelText('Code de secours'), 'abcde-23456{Enter}')
    expect(await admin()).toBeInTheDocument()
    expect(sent(requests, 'POST /admin/second-check/proofs')).toEqual([{ code: 'abcde-23456' }])
  })

  it('goes back to the code of the app', async () => {
    openGate(CLOSED)
    await clickButton('Utiliser un code de secours')
    await clickButton('Utiliser mon appli')
    expect(screen.getByLabelText('Code de ton appli')).toBeInTheDocument()
  })

  it.each([
    { status: 400, code: 'wrongCode', text: 'Ce n’est pas le bon code.' },
    {
      status: 429,
      code: 'tooManyWrongCodes',
      text: 'Cinq mauvais codes d’affilée. Attends un quart d’heure, puis réessaie.',
    },
  ])('stays closed after the answer $code', async ({ status, code, text }) => {
    openGate(CLOSED, { proof: refusal(status, code) })
    await userEvent.type(await screen.findByLabelText('Code de ton appli'), '123456')
    expect(await screen.findByRole('alert')).toHaveTextContent(text)
  })

  it('sets the app up, then waits until the recovery codes are kept', async () => {
    const { requests, container } = openGate(NOT_SET_UP)
    await clickButton('Commencer')
    expect(await screen.findByRole('img', { name: 'QR code de la clé' })).toBeInTheDocument()
    expect(screen.getByText(KEY.secret)).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Ouvrir mon appli de codes' })).toHaveAttribute(
      'href',
      KEY.address,
    )
    expect(await axe(container)).toHaveNoViolations()

    await userEvent.type(screen.getByLabelText('Code de ton appli'), '654321')
    expect(await screen.findByRole('list', { name: 'Codes de secours' })).toHaveTextContent(
      CODES.join(''),
    )
    expect(await axe(container)).toHaveNoViolations()
    expect(sent(requests, 'PUT /admin/second-check/key')).toEqual([{ code: '654321' }])
    expect(screen.queryByRole('heading', { name: 'L’admin' })).not.toBeInTheDocument()

    await clickButton('Je les ai gardés')
    expect(await admin()).toBeInTheDocument()
  })

  it('copies the key and the recovery codes', async () => {
    userEvent.setup()
    const writeText = vi.spyOn(navigator.clipboard, 'writeText').mockResolvedValue()
    openGate(NOT_SET_UP)
    await clickButton('Commencer')
    await clickButton('Copier la clé')
    expect(await screen.findByText('C’est copié')).toBeInTheDocument()
    expect(writeText).toHaveBeenLastCalledWith(KEY.secret)
    await userEvent.type(screen.getByLabelText('Code de ton appli'), '654321')
    await clickButton('Copier les codes')
    await waitFor(() => expect(writeText).toHaveBeenLastCalledWith(CODES.join('\n')))
  })

  it('says so when the key does not arrive or the copy fails', async () => {
    let isDown = true
    openGate(NOT_SET_UP, {
      'POST /admin/second-check/key': () =>
        isDown ? refusal(500, 'unexpected')() : Response.json(KEY),
    })
    await clickButton('Commencer')
    expect(await screen.findByRole('alert')).toBeInTheDocument()
    isDown = false
    userEvent.setup()
    vi.spyOn(navigator.clipboard, 'writeText').mockRejectedValueOnce(new Error('refused'))
    await clickButton('Commencer')
    await clickButton('Copier la clé')
    expect(await screen.findByText('Rien n’a été copié. Réessaie.')).toBeInTheDocument()
  })
})
