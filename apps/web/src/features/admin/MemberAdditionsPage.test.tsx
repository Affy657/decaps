import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { axe } from 'vitest-axe'
import type { MemberAdditions } from '@/shared/api/client'
import { refusal, stubApi } from '@/shared/test/answers'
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
    expect(await screen.findByRole('alert')).toHaveTextContent('Un problème est survenu')
  })

  it('says when the unblocking is refused', async () => {
    open(memberAdditionsWith({ blockedAt: '2026-12-01T12:00:00Z' }), {
      [UNBLOCK]: refusal(500, 'unexpected'),
    })
    await userEvent.click(await screen.findByRole('button', { name: 'Débloquer ses ajouts' }))
    expect(await screen.findByRole('alert')).toHaveTextContent('Un problème est survenu')
  })
})
