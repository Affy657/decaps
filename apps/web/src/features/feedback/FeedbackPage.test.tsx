import { act, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { axe } from 'vitest-axe'
import { heldAnswer, refusal, stubApi } from '@/shared/test/answers'
import { withApp } from '@/shared/test/withApp'
import { FeedbackPage } from './FeedbackPage'

const noContent = () => new Response(null, { status: 204 })

function open(answer: () => Response | Promise<Response> = noContent) {
  const requests = stubApi({ 'POST /me/feedback': answer })
  const router = createMemoryRouter(
    [
      { path: '/app/settings', element: 'The settings' },
      { path: '/app/feedback', Component: FeedbackPage },
    ],
    { initialEntries: ['/app/feedback'] },
  )
  const page = render(withApp(<RouterProvider router={router} />))
  return { ...page, router, sent: () => requests.map(({ body }) => body) }
}

const press = (name: string) => userEvent.click(screen.getByRole('button', { name }))
const field = () => screen.getByLabelText('Ton message')

describe('FeedbackPage', () => {
  afterEach(() => vi.unstubAllGlobals())

  it('sends an idea, thanks the member and leads back to the settings', async () => {
    const { container, sent } = open()
    expect(screen.getByRole('radio', { name: 'Une idée' })).toBeChecked()
    await userEvent.type(field(), '  Trier par marque.  ')
    expect(await axe(container)).toHaveNoViolations()
    await press('Envoyer')
    expect(await screen.findByRole('heading', { name: 'Merci !' })).toHaveFocus()
    expect(sent()).toEqual([{ kind: 'idea', text: 'Trier par marque.' }])
    expect(await axe(container)).toHaveNoViolations()
    await press('Revenir aux réglages')
    expect(await screen.findByText('The settings')).toBeInTheDocument()
  })

  it.each([
    { name: 'Un problème', kind: 'problem', hint: /sur quel écran/ },
    { name: 'Autre chose', kind: 'other', hint: /Une question, une remarque/ },
  ])('asks what helps to understand "$name"', async ({ name, kind, hint }) => {
    const { sent } = open()
    await userEvent.click(screen.getByRole('radio', { name }))
    expect(field()).toHaveAttribute('placeholder', expect.stringMatching(hint))
    await userEvent.type(field(), 'La lampe reste allumée.')
    await press('Envoyer')
    await screen.findByRole('heading', { name: 'Merci !' })
    expect(sent()).toEqual([{ kind, text: 'La lampe reste allumée.' }])
  })

  it('warns before losing a message that was not sent', async () => {
    const { router } = open()
    await userEvent.type(field(), 'Trier par marque.')
    await act(async () => router.navigate('/app/settings'))
    expect(screen.getByRole('dialog', { name: 'Partir sans enregistrer ?' })).toBeVisible()
    await press('Rester ici')
    expect(field()).toHaveValue('Trier par marque.')
    await act(async () => router.navigate('/app/settings'))
    await press('Partir sans enregistrer')
    expect(await screen.findByText('The settings')).toBeInTheDocument()
  })

  it('leaves at once when nothing is written', async () => {
    open()
    await press('Retour')
    expect(await screen.findByText('The settings')).toBeInTheDocument()
  })

  it('asks for a text before sending', async () => {
    const { sent } = open()
    await userEvent.type(field(), '   ')
    await press('Envoyer')
    expect(field()).toBeInvalid()
    expect(field()).toHaveFocus()
    expect(screen.getByRole('alert')).toHaveTextContent('Écris d’abord ton message')
    await userEvent.type(field(), 'Trier')
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
    expect(sent()).toEqual([])
  })

  it('counts what is written and stops at the limit', async () => {
    open()
    expect(field()).toHaveAttribute('maxlength', '1000')
    await userEvent.type(field(), 'Trier')
    expect(screen.getByText(/^5 sur 1\s000$/)).toBeInTheDocument()
  })

  it.each([
    { answer: refusal(500, 'unexpected'), problem: 'Un problème est survenu' },
    { answer: refusal(429, 'tooManyFeedback'), problem: 'Tu as envoyé 20 messages en un jour' },
    { answer: () => Promise.reject(new TypeError('offline')), problem: 'Vérifie ta connexion' },
  ])('keeps the text and says "$problem"', async ({ answer, problem }) => {
    open(answer)
    await userEvent.type(field(), 'Trier par marque.')
    await press('Envoyer')
    expect(await screen.findByRole('alert')).toHaveTextContent(problem)
    expect(field()).toHaveValue('Trier par marque.')
  })

  it('sends once, whatever the number of taps', async () => {
    const { promise } = heldAnswer()
    const { sent } = open(() => promise)
    await userEvent.type(field(), 'Trier par marque.')
    await press('Envoyer')
    await press('Envoyer')
    await userEvent.type(field(), ' Vite.')
    expect(field()).toHaveValue('Trier par marque.')
    expect(sent()).toHaveLength(1)
  })

  it('leaves the keyboard where it is while the message leaves', async () => {
    const { promise } = heldAnswer()
    open(() => promise)
    await userEvent.type(field(), 'Trier par marque.')
    await userEvent.type(screen.getByRole('radio', { name: 'Une idée' }), '{Enter}')
    expect(screen.getByRole('button', { name: 'Envoyer' })).toHaveAttribute('aria-busy', 'true')
    expect(screen.getByRole('radio', { name: 'Une idée' })).toBeEnabled()
    expect(screen.getByRole('radio', { name: 'Une idée' })).toHaveFocus()
  })

  it('offers to write another one', async () => {
    open()
    await userEvent.click(screen.getByRole('radio', { name: 'Un problème' }))
    await userEvent.type(field(), 'La lampe reste allumée.')
    await press('Envoyer')
    await screen.findByRole('heading', { name: 'Merci !' })
    await press('Écrire un autre message')
    expect(screen.getByRole('heading', { name: 'Envoyer un retour' })).toHaveFocus()
    expect(field()).toHaveValue('')
    expect(screen.getByRole('radio', { name: 'Une idée' })).toBeChecked()
  })
})
