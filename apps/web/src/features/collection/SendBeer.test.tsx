import { act, render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { axe } from 'vitest-axe'
import type { Recipient } from '@/shared/api/client'
import { heldAnswer, refusal, stubApi } from '@/shared/test/answers'
import { removeVibrator, stubVibrator } from '@/shared/test/vibrator'
import { withApp } from '@/shared/test/withApp'
import { SendBeer } from './SendBeer'
import { beerWith, recipientWith } from './testBeers'

const RECIPIENTS = 'GET /me/collection/postiche/recipients'
const SENDING = 'POST /me/collection/postiche/recipients'
const noContent = () => new Response(null, { status: 204 })
const LUCAS = recipientWith()
const INES = recipientWith({ username: 'Inès', badgeColor: 'red' })

function answerWith(...answers: readonly (readonly Recipient[])[]) {
  let reads = 0
  return stubApi({
    [RECIPIENTS]: () => Response.json(answers[Math.min(reads++, answers.length - 1)]),
    [SENDING]: noContent,
  })
}

async function openSheet({ isShareable = true } = {}) {
  const { container } = render(
    withApp(
      <MemoryRouter>
        <SendBeer beer={beerWith()} isShareable={isShareable} />
      </MemoryRouter>,
    ),
  )
  await userEvent.click(screen.getByRole('button', { name: 'Envoyer à un ami' }))
  return container
}

const friend = (name: string) => screen.findByRole('button', { name })
const press = (name: string) => userEvent.click(screen.getByRole('button', { name }))

describe('SendBeer', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
    removeVibrator()
  })

  it('reads the friends only once the sheet opens', async () => {
    const requests = answerWith([LUCAS])
    render(withApp(<SendBeer beer={beerWith()} isShareable />))
    await act(async () => undefined)
    expect(requests).toHaveLength(0)
    await press('Envoyer à un ami')
    expect(await screen.findByRole('heading', { name: 'Envoyer Postiche' })).toHaveFocus()
    expect(await friend('Lucas')).toHaveAttribute('aria-pressed', 'false')
  })

  it('sends the beer to several friends with the chosen word', async () => {
    const vibrator = stubVibrator()
    const requests = answerWith(
      [LUCAS, INES],
      [
        { ...LUCAS, isSent: true },
        { ...INES, isSent: true },
      ],
    )
    const container = await openSheet()
    await userEvent.click(await friend('Lucas'))
    expect(screen.getByRole('button', { name: 'Envoyer à 1 ami' })).toBeInTheDocument()
    await press('Inès')
    await press('Tu connais ?')
    expect(await axe(container)).toHaveNoViolations()
    await press('Envoyer à 2 amis')
    expect(await screen.findByText('Envoyée à 2 amis')).toBeInTheDocument()
    expect(requests.find(({ route }) => route === SENDING)?.body).toEqual({
      recipients: ['Lucas', 'Inès'],
      word: 'knowIt',
    })
    expect(await friend('Lucas Envoyée')).toBeDisabled()
    expect(vibrator).toHaveBeenLastCalledWith([18, 70, 32])
  })

  it('starts with a word, so that one tap on a friend is enough', async () => {
    const requests = answerWith([LUCAS])
    await openSheet()
    await userEvent.click(await friend('Lucas'))
    await press('Envoyer à 1 ami')
    await screen.findByText('Envoyée à 1 ami')
    expect(requests.find(({ route }) => route === SENDING)?.body).toEqual({
      recipients: ['Lucas'],
      word: 'yourKind',
    })
  })

  it('leaves out a friend who has the beer or already received it', async () => {
    answerWith([
      recipientWith({ username: 'Manon', hasBeer: true }),
      recipientWith({ username: 'Hugo', isSent: true }),
      recipientWith({ username: 'Zoé', hasBeer: true, isSent: true }),
    ])
    await openSheet()
    expect(await friend('Manon L’a déjà')).toBeDisabled()
    expect(await friend('Hugo Envoyée')).toBeDisabled()
    expect(await friend('Zoé L’a déjà')).toBeDisabled()
    expect(screen.queryByRole('button', { name: 'Envoyer' })).not.toBeInTheDocument()
  })

  it('asks for a friend before sending', async () => {
    const requests = answerWith([LUCAS])
    await openSheet()
    await userEvent.click(await friend('Lucas'))
    await press('Lucas')
    await press('Envoyer')
    expect(screen.getByRole('alert')).toHaveTextContent('Choisis au moins un ami.')
    expect(requests.map(({ route }) => route)).toEqual([RECIPIENTS])
    await press('Lucas')
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })

  it('sends once, even with a double tap', async () => {
    const answer = heldAnswer()
    const requests = stubApi({
      [RECIPIENTS]: () => Response.json([LUCAS]),
      [SENDING]: () => answer.promise,
    })
    await openSheet()
    await userEvent.click(await friend('Lucas'))
    await userEvent.dblClick(screen.getByRole('button', { name: 'Envoyer à 1 ami' }))
    answer.release(noContent())
    await screen.findByText('Envoyée à 1 ami')
    expect(requests.filter(({ route }) => route === SENDING)).toHaveLength(1)
  })

  it.each([
    [
      409,
      'recipientUnavailable',
      'Un de ces amis ne peut plus recevoir cette bière. Refais ton choix.',
    ],
    [
      429,
      'tooManySentBeers',
      'Tu as droit à 20 envois par jour, même avec le cœur sur la main. Choisis moins d’amis, ou réessaie plus tard.',
    ],
  ])('says why the beer was refused, status %i', async (status, code, sentence) => {
    stubApi({
      [RECIPIENTS]: () => Response.json([LUCAS]),
      [SENDING]: refusal(status, code),
    })
    await openSheet()
    await userEvent.click(await friend('Lucas'))
    await press('Envoyer à 1 ami')
    expect(await screen.findByRole('alert')).toHaveTextContent(sentence)
  })

  it('forgets a chosen friend who can no longer receive the beer', async () => {
    let reads = 0
    stubApi({
      [RECIPIENTS]: () => Response.json(reads++ === 0 ? [LUCAS, INES] : [INES]),
      [SENDING]: refusal(409, 'recipientUnavailable'),
    })
    await openSheet()
    await userEvent.click(await friend('Lucas'))
    await press('Inès')
    await press('Envoyer à 2 amis')
    expect(await screen.findByRole('button', { name: 'Envoyer à 1 ami' })).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Lucas' })).not.toBeInTheDocument()
  })

  it('says why the beer was refused even when nobody is left to choose', async () => {
    let reads = 0
    stubApi({
      [RECIPIENTS]: () => Response.json(reads++ === 0 ? [LUCAS] : []),
      [SENDING]: refusal(409, 'recipientUnavailable'),
    })
    await openSheet()
    await userEvent.click(await friend('Lucas'))
    await press('Envoyer à 1 ami')
    expect(await screen.findByRole('alert')).toHaveTextContent('Un de ces amis')
  })

  it('keeps the link when nobody follows me', async () => {
    answerWith([])
    const container = await openSheet()
    const sheet = within(await screen.findByRole('dialog'))
    expect(await sheet.findByText('Personne ne te suit encore')).toBeInTheDocument()
    expect(sheet.queryByRole('group', { name: 'Ton mot' })).not.toBeInTheDocument()
    expect(sheet.getByRole('button', { name: 'Copier le lien' })).toBeInTheDocument()
    expect(await axe(container)).toHaveNoViolations()
  })

  it('shares a link only for a checked beer', async () => {
    answerWith([LUCAS])
    await openSheet({ isShareable: false })
    await friend('Lucas')
    expect(screen.queryByRole('button', { name: 'Copier le lien' })).not.toBeInTheDocument()
  })

  it('reads the friends again after an outage', async () => {
    stubApi({ [RECIPIENTS]: refusal(500, 'unexpected') })
    await openSheet()
    expect(await screen.findByRole('alert')).toBeInTheDocument()
    answerWith([LUCAS])
    await press('Réessayer')
    expect(await friend('Lucas')).toBeInTheDocument()
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })

  it('starts afresh when the sheet opens again', async () => {
    answerWith([LUCAS])
    await openSheet()
    await userEvent.click(await friend('Lucas'))
    await press('Fermer')
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
    await press('Envoyer à un ami')
    expect(await friend('Lucas')).toHaveAttribute('aria-pressed', 'false')
  })

  it('finds a friend among many, and keeps those already chosen', async () => {
    const many = Array.from({ length: 13 }, (_, place) =>
      recipientWith({ username: `Hugo${place}` }),
    )
    answerWith([LUCAS, ...many])
    const container = await openSheet()
    await userEvent.click(await friend('Lucas'))
    const field = screen.getByRole('searchbox', { name: 'Chercher par pseudo' })
    await userEvent.type(field, 'hugo12')
    expect(screen.queryByRole('button', { name: 'Lucas' })).not.toBeInTheDocument()
    await press('Hugo12')
    expect(screen.getByRole('button', { name: 'Envoyer à 2 amis' })).toBeInTheDocument()
    expect(await axe(container)).toHaveNoViolations()
    await userEvent.type(field, '3')
    expect(screen.getByText('Inconnu au comptoir', { selector: '[aria-live]' })).toBeInTheDocument()
  })

  it('shows first the friends who can still receive the beer', async () => {
    answerWith([recipientWith({ username: 'Manon', hasBeer: true }), LUCAS])
    await openSheet()
    await friend('Lucas')
    const row = within(screen.getByRole('list', { name: 'Les membres qui te suivent' }))
    expect(row.getAllByRole('button').map(({ textContent }) => textContent)).toEqual([
      'LLucas ',
      'MManon L’a déjà',
    ])
  })
})
