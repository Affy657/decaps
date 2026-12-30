import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { axe } from 'vitest-axe'
import { keepKnownPasskey, knownPasskey } from '@/features/account/knownPasskey'
import type { Passkey } from '@/shared/api/client'
import { keepLanguageChoice, type Language } from '@/shared/i18n/languages'
import { loadPageTexts } from '@/shared/i18n/pageTexts'
import { refusal, stubApi } from '@/shared/test/answers'
import { forgetPasskeyPhone, stubPasskeyPhone } from '@/shared/test/passkeyPhone'
import { withApp } from '@/shared/test/withApp'
import { DevicesPage } from './DevicesPage'

const ON_PHONE: Passkey = {
  id: 'phone',
  credential: '_---',
  manager: 'iCloudKeychain',
  system: 'iphone',
  browser: 'safari',
  createdAt: '2026-12-01T12:00:00Z',
  lastUsedOn: '2026-12-27',
}

const ON_COMPUTER: Passkey = {
  ...ON_PHONE,
  id: 'computer',
  credential: 'computer',
  manager: null,
  system: 'windows',
  browser: 'chrome',
  createdAt: '2026-12-12T12:00:00Z',
  lastUsedOn: null,
}

const CREATE = 'Créer une passkey'
const DELETE = 'Supprimer Windows, Chrome'

type Answers = Parameters<typeof stubApi>[0]

async function open(
  passkeys: readonly Passkey[],
  answers: Answers = {},
  language: Language = 'fr',
) {
  const left = [...passkeys]
  keepLanguageChoice(language)
  const requests = stubApi({
    'GET /me/sessions': () => Response.json([]),
    'GET /me/passkeys': () => Response.json(left),
    'POST /me/passkeys/challenges': () =>
      Response.json({
        challenge: 'AQID',
        memberHandle: 'BAUG',
        username: 'Adrien',
        knownCredentials: [],
      }),
    'POST /me/passkeys': () => {
      left.unshift(ON_PHONE)
      return new Response(null, { status: 204 })
    },
    'DELETE /me/passkeys/computer': () => {
      left.splice(left.indexOf(ON_COMPUTER), 1)
      return new Response(null, { status: 204 })
    },
    ...answers,
  })
  const router = createMemoryRouter([{ path: '/', loader: loadPageTexts, Component: DevicesPage }])
  const { container } = render(withApp(<RouterProvider router={router} />, language))
  await screen.findByRole('heading', { level: 2, name: 'Passkeys' })
  return { container, routes: () => requests.map(({ route }) => route) }
}

const rows = async () => {
  const list = await screen.findByRole('list', { name: 'Passkeys' })
  return within(list).getAllByRole('listitem')
}

const click = async (name: string) => userEvent.click(await screen.findByRole('button', { name }))

describe('the passkeys of the settings', () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['Date'], now: new Date('2026-12-28T15:00:00') })
    stubPasskeyPhone()
  })

  afterEach(() => {
    vi.useRealTimers()
    forgetPasskeyPhone()
    localStorage.clear()
  })

  it('names each one, its last sign-in and the day it was created', async () => {
    keepKnownPasskey(ON_PHONE.credential)
    const { container } = await open([ON_COMPUTER, ON_PHONE])
    const [computer, phone] = await rows()
    expect(computer).toHaveTextContent(
      /Windows, Chrome.*Jamais utilisée.*Créée le 12 décembre 2026/,
    )
    expect(computer).not.toHaveTextContent('Sur cet appareil')
    expect(phone).toHaveTextContent(
      /Trousseau iCloud.*Sur cet appareil.*Dernière connexion : hier.*Créée le 1er décembre 2026/,
    )
    expect(await axe(container)).toHaveNoViolations()
  })

  it('speaks English too', async () => {
    await open([ON_COMPUTER, ON_PHONE], {}, 'en')
    const [computer, phone] = await rows()
    expect(computer).toHaveTextContent(/Never used.*Created on December 12, 2026/)
    expect(phone).toHaveTextContent(/iCloud Keychain.*Last sign-in: yesterday/)
  })

  it('explains what a passkey is to those who ask', async () => {
    await open([])
    await click('En savoir plus : Passkeys')
    expect(screen.getByText(/avec ton empreinte, ton visage ou le code/)).toBeVisible()
  })

  it('creates the first one', async () => {
    await open([])
    expect(await screen.findByText('Tu n’en as pas encore.')).toBeVisible()
    await click(CREATE)
    await waitFor(async () => expect(await rows()).toHaveLength(1))
    expect((await rows())[0]).toHaveTextContent('Sur cet appareil')
  })

  it('says when it was not created', async () => {
    await open([], { 'POST /me/passkeys': refusal(400, 'passkeyRefused') })
    await click(CREATE)
    expect(await screen.findByRole('alert')).toHaveTextContent(
      'La passkey n’a pas été créée. Réessaie.',
    )
  })

  it('creates none on a device that cannot', async () => {
    stubPasskeyPhone({ canCheckOwner: false })
    await open([ON_PHONE])
    await rows()
    expect(screen.queryByRole('button', { name: CREATE })).not.toBeInTheDocument()
  })

  it('says that ten is the most, in place of the button', async () => {
    const ten = Array.from({ length: 10 }, (_, place) => ({ ...ON_PHONE, id: `passkey-${place}` }))
    await open(ten)
    expect(await screen.findByText(/Tu as déjà 10 passkeys/)).toBeVisible()
    expect(screen.queryByRole('button', { name: CREATE })).not.toBeInTheDocument()
  })

  it('deletes one once confirmed, and lets the phone forget it', async () => {
    keepKnownPasskey(ON_COMPUTER.credential)
    const phone = stubPasskeyPhone()
    const { routes } = await open([ON_COMPUTER, ON_PHONE])
    await click(DELETE)
    const question = screen.getByRole('dialog', { name: 'Supprimer cette passkey ?' })
    expect(question).toHaveTextContent('Windows, Chrome')
    expect(await axe(question)).toHaveNoViolations()
    expect(routes()).not.toContain('DELETE /me/passkeys/computer')

    await click('Supprimer')

    await waitFor(async () => expect(await rows()).toHaveLength(1))
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
    expect(knownPasskey()).toBeNull()
    expect(phone.signalUnknownCredential).toHaveBeenCalledWith(
      expect.objectContaining({ credentialId: ON_COMPUTER.credential }),
    )
  })

  it('keeps one when I change my mind', async () => {
    const { routes } = await open([ON_COMPUTER])
    await click(DELETE)
    await click('La garder')
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
    expect(routes()).not.toContain('DELETE /me/passkeys/computer')
  })

  it('waits for the answer before it closes the question', async () => {
    await open([ON_COMPUTER], {
      'DELETE /me/passkeys/computer': () => new Promise(() => undefined),
    })
    await click(DELETE)
    await click('Supprimer')
    await click('Fermer')
    expect(screen.getByRole('dialog', { name: 'Supprimer cette passkey ?' })).toBeVisible()
  })

  it('takes away one that was already gone', async () => {
    await open([ON_COMPUTER, ON_PHONE], {
      'DELETE /me/passkeys/computer': refusal(404, 'unexpected'),
    })
    await click(DELETE)
    await click('Supprimer')
    await waitFor(async () => expect(await rows()).toHaveLength(1))
  })

  it('says when one could not be deleted, and keeps it', async () => {
    await open([ON_COMPUTER], { 'DELETE /me/passkeys/computer': refusal(500, 'unexpected') })
    await click(DELETE)
    await click('Supprimer')
    expect(await within(screen.getByRole('dialog')).findByRole('alert')).toBeVisible()
    expect(document.querySelectorAll('li')).toHaveLength(1)
  })
})
