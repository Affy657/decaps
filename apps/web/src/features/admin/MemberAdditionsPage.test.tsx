import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { axe } from 'vitest-axe'
import type { MemberAdditions, Strike } from '@/shared/api/client'
import { refusal, SAMPLE_PROFILE, stubApi } from '@/shared/test/answers'
import { openAdmin } from './openAdmin'
import { memberAdditionsWith, memberAdditionWith } from './testReviews'

const BLOCK = 'PUT /admin/members/Lucas/addition-block'
const UNBLOCK = 'DELETE /admin/members/Lucas/addition-block'

function open(additions: MemberAdditions, answers = {}) {
  let { blockedAt } = additions
  const change = (date: string | null) => () => {
    blockedAt = date
    return new Response(null, { status: 204 })
  }
  stubApi({
    'GET /admin/members/Lucas/additions': () => Response.json({ ...additions, blockedAt }),
    [BLOCK]: change('2026-12-01T12:00:00Z'),
    [UNBLOCK]: change(null),
    ...answers,
  })
  return openAdmin('/app/admin/members/Lucas')
}

const STRIKE: Strike = {
  id: 'strike-1',
  reason: 'fakeBeer',
  beerName: 'Canular Cerise',
  givenAt: '2026-12-01T12:00:00Z',
  expiresAt: '2027-06-01T12:00:00Z',
}

function openWithStrikes(given: readonly Strike[]) {
  const id = '019b4f00-0000-4000-8000-000000000001'
  vi.spyOn(crypto, 'randomUUID').mockReturnValue(id)
  let strikes = [...given]
  const change = (changed: Strike[]) => () => {
    strikes = changed
    return new Response(null, { status: 204 })
  }
  const requests = stubApi({
    'GET /admin/members/Lucas/additions': () => Response.json(memberAdditionsWith({ strikes })),
    [`PUT /admin/members/Lucas/strikes/${id}`]: change([
      { ...STRIKE, id, reason: 'abusiveReports', beerName: null },
    ]),
    'DELETE /admin/members/Lucas/strikes/strike-1': change([]),
  })
  return { requests, ...openAdmin('/app/admin/members/Lucas') }
}

const block = async () => {
  await userEvent.click(await screen.findByRole('button', { name: 'Bloquer ses ajouts' }))
  const sheet = within(screen.getByRole('dialog', { name: 'Bloquer les ajouts de Lucas ?' }))
  await userEvent.click(sheet.getByRole('button', { name: 'Bloquer ses ajouts' }))
}

describe('MemberAdditionsPage', () => {
  afterEach(() => vi.unstubAllGlobals())

  it('shows what became of the latest additions of a member', async () => {
    const { container } = open(
      memberAdditionsWith({
        latest: [
          memberAdditionWith(),
          memberAdditionWith({
            id: '2',
            photo: '/api/admin/additions/2/photo',
            beerId: 'sornette',
            beerName: 'Sornette',
            status: 'approved',
          }),
          memberAdditionWith({ id: '3', beerId: null, beerName: null, status: 'rejected' }),
        ],
      }),
    )
    expect(await screen.findByRole('heading', { name: 'Lucas' })).toBeInTheDocument()
    expect(screen.getByText('6 fiches ajoutées, 1 refusée')).toBeInTheDocument()
    expect(screen.getByText('Membre depuis oct. 2026')).toBeInTheDocument()
    const latest = within(screen.getByRole('list', { name: 'Ses derniers ajouts' }))
    expect(latest.getAllByRole('listitem').map((row) => row.textContent)).toEqual([
      "Décaps'Canular CeriseAujourd’huiÀ vérifier",
      'SornetteAujourd’huiValidée',
      "Décaps'Fiche suppriméeAujourd’huiRefusée",
    ])
    expect(latest.getAllByRole('link').map((link) => link.getAttribute('href'))).toEqual([
      '/app/admin/beers/canular-cerise',
      '/app/admin/beers/sornette',
    ])
    expect(await axe(container)).toHaveNoViolations()
  })

  it('says when a member has added nothing', async () => {
    open(memberAdditionsWith({ latest: [] }))
    expect(await screen.findByText('Aucun ajout pour l’instant.')).toBeInTheDocument()
  })

  it('blocks the additions after a confirmation, then unblocks them', async () => {
    open(memberAdditionsWith())
    await block()
    expect(
      await screen.findByText('Ses ajouts sont bloqués depuis le 1er décembre'),
    ).toBeInTheDocument()
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Débloquer ses ajouts' }))
    expect(await screen.findByRole('button', { name: 'Bloquer ses ajouts' })).toBeInTheDocument()
  })

  it('says when the block is refused', async () => {
    open(memberAdditionsWith(), { [BLOCK]: refusal(500, 'unexpected') })
    await block()
    expect(await screen.findByRole('alert')).toHaveTextContent('Ça n’a pas marché')
  })

  it('says when the unblocking is refused', async () => {
    open(memberAdditionsWith({ blockedAt: '2026-12-01T12:00:00Z' }), {
      [UNBLOCK]: refusal(500, 'unexpected'),
    })
    await userEvent.click(await screen.findByRole('button', { name: 'Débloquer ses ajouts' }))
    expect(await screen.findByRole('alert')).toHaveTextContent('Ça n’a pas marché')
  })

  it('says until when the strikes block the additions', async () => {
    open(memberAdditionsWith({ blockedUntil: '2027-02-01T12:00:00Z' }))
    expect(
      await screen.findByText('Ses ajouts sont bloqués jusqu’au 1er février'),
    ).toBeInTheDocument()
  })

  it('gives a strike once a reason is chosen', async () => {
    const { requests, container } = openWithStrikes([])
    expect(await screen.findByText('Aucun blâme.')).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Donner un blâme' }))
    const sheet = within(screen.getByRole('dialog', { name: 'Donner un blâme à Lucas ?' }))
    expect(sheet.getByRole('button', { name: 'Donner un blâme' })).toBeDisabled()
    await userEvent.selectOptions(sheet.getByLabelText('Blâme'), 'Signalements abusifs')
    expect(
      await sheet.findByText('C’est son premier blâme. Ce membre sera seulement averti.'),
    ).toBeInTheDocument()
    expect(await axe(container)).toHaveNoViolations()
    await userEvent.click(sheet.getByRole('button', { name: 'Donner un blâme' }))
    const given = within(await screen.findByRole('list', { name: 'Blâmes' }))
    expect(given.getByText('Signalements abusifs')).toBeInTheDocument()
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(requests.filter(({ route }) => route.startsWith('PUT')).map(({ body }) => body)).toEqual(
      [{ reason: 'abusiveReports', isSerious: false }],
    )
  })

  it('suspends the account at once for a serious case', async () => {
    const { requests } = openWithStrikes([])
    await userEvent.click(await screen.findByRole('button', { name: 'Donner un blâme' }))
    const sheet = within(screen.getByRole('dialog', { name: 'Donner un blâme à Lucas ?' }))
    await userEvent.selectOptions(sheet.getByLabelText('Blâme'), 'Contenu offensant')
    await userEvent.click(sheet.getByRole('switch', { name: 'Suspendre tout de suite' }))
    expect(
      await sheet.findByText(
        'Avec ce blâme, son compte sera suspendu, puis supprimé au bout de 30 jours.',
      ),
    ).toBeInTheDocument()
    await userEvent.click(sheet.getByRole('button', { name: 'Donner un blâme' }))
    await screen.findByRole('list', { name: 'Blâmes' })
    expect(requests.find(({ route }) => route.startsWith('PUT'))?.body).toEqual({
      reason: 'offensiveContent',
      isSerious: true,
    })
  })

  it('leaves out the choice to suspend when the next strike does it', async () => {
    open(memberAdditionsWith({ nextStrike: 'accountSuspended' }))
    await userEvent.click(await screen.findByRole('button', { name: 'Donner un blâme' }))
    const sheet = within(screen.getByRole('dialog', { name: 'Donner un blâme à Lucas ?' }))
    await userEvent.selectOptions(sheet.getByLabelText('Blâme'), 'Contenu offensant')
    expect(
      sheet.getByText(
        'Avec ce blâme, son compte sera suspendu, puis supprimé au bout de 30 jours.',
      ),
    ).toBeInTheDocument()
    expect(sheet.queryByRole('switch')).not.toBeInTheDocument()
  })

  it('says when a suspended account goes, and offers no other strike', async () => {
    open(memberAdditionsWith({ strikes: [STRIKE], deletionAt: '2027-02-01T12:00:00Z' }))
    expect(
      await screen.findByText('Son compte est suspendu. Il sera supprimé le 1er février'),
    ).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Donner un blâme' })).not.toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Retirer' })).toBeInTheDocument()
  })

  it('takes a strike back after a confirmation', async () => {
    openWithStrikes([STRIKE])
    const given = within(await screen.findByRole('list', { name: 'Blâmes' }))
    expect(given.getByText('Fausse bière : Canular Cerise')).toBeInTheDocument()
    expect(given.getByText('Donné le 1er décembre, s’efface le 1er juin')).toBeInTheDocument()
    await userEvent.click(given.getByRole('button', { name: 'Retirer' }))
    const sheet = within(screen.getByRole('dialog', { name: 'Retirer ce blâme ?' }))
    await userEvent.click(sheet.getByRole('button', { name: 'Retirer' }))
    expect(await screen.findByText('Aucun blâme.')).toBeInTheDocument()
  })

  it('offers the admin no strike for themselves', async () => {
    open(memberAdditionsWith({ username: 'Adrien' }), {
      'GET /me': () => Response.json(SAMPLE_PROFILE),
    })
    await screen.findByRole('heading', { name: 'Adrien' })
    await waitFor(() =>
      expect(screen.queryByRole('heading', { name: 'Blâmes' })).not.toBeInTheDocument(),
    )
  })
})
