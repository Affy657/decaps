import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { axe } from 'vitest-axe'
import type { MemberSummary } from '@/shared/api/client'
import { keepLanguageChoice } from '@/shared/i18n/languages'
import { refusal, stubApi } from '@/shared/test/answers'
import { openFriends } from './openFriends'
import { memberWith } from './testFriends'

const ADDRESS = '/app/settings/blocked'
const LUCAS = memberWith({ followed: false })
const MANON = memberWith({ username: 'Manon', followed: false })

const answerWith = (...members: readonly MemberSummary[]) =>
  stubApi({
    'GET /me/blocked-members': () => Response.json(members),
    'DELETE /me/blocked-members/Lucas': () => new Response(null, { status: 204 }),
  })

describe('BlockedMembersPage', () => {
  beforeEach(() => keepLanguageChoice('fr'))

  afterEach(() => vi.unstubAllGlobals())

  it('lists who I blocked, without a way to a profile that no longer opens', async () => {
    answerWith(LUCAS, MANON)
    const { container } = openFriends(ADDRESS)
    expect(await screen.findByText('Lucas')).toBeInTheDocument()
    expect(screen.getByText('Manon')).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Membres bloqués', level: 1 })).toBeInTheDocument()
    expect(screen.queryByRole('link')).not.toBeInTheDocument()
    expect(await axe(container)).toHaveNoViolations()
  })

  it('unblocks a member, who leaves the list', async () => {
    const requests = answerWith(LUCAS, MANON)
    openFriends(ADDRESS)
    await userEvent.click(await screen.findByRole('button', { name: 'Débloquer Lucas' }))
    await waitFor(() => expect(screen.queryByText('Lucas')).not.toBeInTheDocument())
    expect(screen.getByText('Manon')).toBeInTheDocument()
    expect(requests.at(-1)?.route).toBe('DELETE /me/blocked-members/Lucas')
  })

  it('forgets what it knew of my friends once a member is unblocked', async () => {
    answerWith(LUCAS, MANON)
    const { client } = openFriends(ADDRESS)
    client.setQueryData(['friends', 'leaderboard'], [])
    client.setQueryData(['beers', 'sornette'], {})
    client.setQueryData(['recipients', 'sornette'], [])
    await userEvent.click(await screen.findByRole('button', { name: 'Débloquer Lucas' }))
    await waitFor(() => expect(screen.queryByText('Lucas')).not.toBeInTheDocument())
    expect(client.getQueryData(['friends', 'leaderboard'])).toBeUndefined()
    expect(client.getQueryData(['beers', 'sornette'])).toBeUndefined()
    expect(client.getQueryData(['recipients', 'sornette'])).toBeUndefined()
  })

  it('keeps the member in the list when they are not unblocked', async () => {
    stubApi({
      'GET /me/blocked-members': () => Response.json([LUCAS]),
      'DELETE /me/blocked-members/Lucas': refusal(400, 'unexpected'),
    })
    openFriends(ADDRESS)
    await userEvent.click(await screen.findByRole('button', { name: 'Débloquer Lucas' }))
    expect(await screen.findByText(/Ça n’a pas marché/)).toBeInTheDocument()
    expect(screen.getByText('Lucas')).toBeInTheDocument()
  })

  it('says that I blocked nobody', async () => {
    answerWith()
    openFriends(ADDRESS)
    expect(
      await screen.findByRole('heading', { name: 'Tu n’as bloqué personne' }),
    ).toBeInTheDocument()
  })

  it('searches a long list by username', async () => {
    const crowd = Array.from({ length: 13 }, (_, place) => memberWith({ username: `Ami${place}` }))
    answerWith(...crowd)
    openFriends(ADDRESS)
    await userEvent.type(
      await screen.findByRole('searchbox', { name: 'Chercher par pseudo' }),
      'ami12',
    )
    expect(screen.getByRole('listitem')).toHaveTextContent('Ami12')
  })
})
