import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { keepLanguageChoice } from '@/shared/i18n/languages'
import { loadPageTexts } from '@/shared/i18n/pageTexts'
import { heldAnswer, refusal, stubApi } from '@/shared/test/answers'
import { withApp } from '@/shared/test/withApp'
import { NotificationTrials } from './NotificationTrials'

const TRIAL = 'POST /admin/notifications/trial'

const answered = (devices: number, reached: number) => () => Response.json({ devices, reached })

async function open(answer: () => Response | Promise<Response>) {
  keepLanguageChoice('fr')
  const { simulations } = await loadPageTexts()
  const requests = stubApi({ [TRIAL]: answer })
  render(withApp(<NotificationTrials texts={simulations.notifications} onProve={vi.fn()} />))
  return requests
}

const choose = (name: string) => userEvent.click(screen.getByRole('button', { name }))

describe('the real notifications of the test button', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
    localStorage.clear()
  })

  it.each([
    ['Un membre te suit', 'newFollower'],
    ['On trinque à ta découverte', 'cheerReceived'],
    ['On t’envoie une bière', 'beerReceived'],
    ['Un ami a goûté ta bière', 'beerTasted'],
    ['Ton ajout est validé', 'additionApproved'],
    ['Ta photo est validée', 'photoApproved'],
    ['Ton info est validée', 'changeApproved'],
  ])('sends « %s »', async (name, kind) => {
    const requests = await open(answered(1, 1))
    await choose(name)
    expect(await screen.findByText('Partie vers 1 appareil.')).toBeInTheDocument()
    expect(requests).toEqual([{ route: TRIAL, body: { kind } }])
  })

  it('leaves time to lock the phone, one notification at a time', async () => {
    const { promise, release } = heldAnswer()
    await open(() => promise)
    await choose('Un membre te suit')
    expect(await screen.findByRole('status')).toHaveTextContent(
      'Elle part dans 5 secondes, verrouille ton téléphone.',
    )
    expect(screen.getByRole('button', { name: 'Un membre te suit' })).toBeDisabled()
    release(answered(2, 2)())
    expect(await screen.findByText('Partie vers 2 appareils.')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Un membre te suit' })).toBeEnabled()
  })

  it.each([
    [0, 0, 'Aucun appareil à prévenir. Active d’abord les notifications dans les réglages.'],
    [1, 0, 'Aucun de tes appareils ne l’a acceptée.'],
    [3, 1, 'Partie vers 1 appareil sur 3.'],
  ])('says what became of it on %i devices, %i reached', async (devices, reached, text) => {
    await open(answered(devices, reached))
    await choose('Un membre te suit')
    expect(await screen.findByText(text)).toBeInTheDocument()
  })

  it('says why it could not leave', async () => {
    await open(refusal(500, 'unexpected'))
    await choose('Un membre te suit')
    expect(await screen.findByRole('alert')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Donner un code' })).not.toBeInTheDocument()
  })
})
