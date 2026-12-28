import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { axe } from 'vitest-axe'
import type { OwnStrike } from '@/shared/api/client'
import { refusal, SAMPLE_PROFILE, stubApi } from '@/shared/test/answers'
import { withApp } from '@/shared/test/withApp'
import { SuspendedPage } from './SuspendedPage'

const STRIKE: OwnStrike = {
  id: 'strike-3',
  reason: 'offensiveContent',
  beerName: null,
  expiresAt: '2027-06-28T12:00:00Z',
  additionsBlockedUntil: null,
  suspends: true,
  rank: 2,
  isAcknowledged: false,
}

function open(answers = {}) {
  const requests = stubApi({
    'GET /me': () => Response.json(SAMPLE_PROFILE),
    'GET /me/strikes': () =>
      Response.json([{ ...STRIKE, id: 'strike-1', reason: 'fakeBeer', suspends: false }, STRIKE]),
    ...answers,
  })
  const page = render(
    withApp(
      <MemoryRouter>
        <SuspendedPage deletionAt="2027-02-01T12:00:00Z" />
      </MemoryRouter>,
    ),
  )
  return { requests, ...page }
}

describe('SuspendedPage', () => {
  afterEach(() => vi.unstubAllGlobals())

  it('says why the account is suspended, when it goes and how to contest', async () => {
    const { container } = open()
    expect(screen.getByRole('heading', { name: 'Ton compte est suspendu' })).toBeInTheDocument()
    expect(await screen.findByText('Contenu offensant')).toBeInTheDocument()
    expect(screen.queryByText('Fausse bière')).not.toBeInTheDocument()
    expect(screen.getByText(/ton compte sera supprimé le 1er février/)).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Écrire à l’admin' })).toHaveAttribute(
      'href',
      '/app/feedback',
    )
    expect(screen.getByRole('button', { name: 'Se déconnecter' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Supprimer mon compte' })).toBeInTheDocument()
    expect(await axe(container)).toHaveNoViolations()
  })

  it('signs a suspended member out', async () => {
    const { requests } = open({
      'DELETE /auth/sessions': () => new Response(null, { status: 204 }),
    })
    await userEvent.click(screen.getByRole('button', { name: 'Se déconnecter' }))
    await waitFor(() =>
      expect(requests.map(({ route }) => route)).toContain('DELETE /auth/sessions'),
    )
  })

  it('still says when the account goes when the reason does not come', () => {
    open({ 'GET /me/strikes': refusal(500, 'unexpected') })
    expect(screen.getByText(/ton compte sera supprimé le 1er février/)).toBeInTheDocument()
  })
})
