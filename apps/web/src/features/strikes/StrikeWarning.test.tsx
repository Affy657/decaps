import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { axe } from 'vitest-axe'
import type { OwnStrike } from '@/shared/api/client'
import { refusal, stubApi } from '@/shared/test/answers'
import { withApp } from '@/shared/test/withApp'
import { StrikeWarning } from './StrikeWarning'

const ACKNOWLEDGE = 'PUT /me/strikes/strike-1/acknowledgement'
const noContent = () => new Response(null, { status: 204 })

const strikeWith = (facts: Partial<OwnStrike> = {}): OwnStrike => ({
  id: 'strike-1',
  reason: 'fakeBeer',
  beerName: 'Canular Cerise',
  expiresAt: '2027-06-28T12:00:00Z',
  additionsBlockedUntil: null,
  suspends: false,
  rank: 1,
  isAcknowledged: false,
  ...facts,
})

function open(strikes: readonly OwnStrike[], answers = {}) {
  const requests = stubApi({
    'GET /me/strikes': () => Response.json(strikes),
    [ACKNOWLEDGE]: noContent,
    'PUT /me/strikes/strike-2/acknowledgement': noContent,
    ...answers,
  })
  const router = createMemoryRouter(
    [
      { path: '/app', Component: StrikeWarning },
      { path: '/app/feedback', element: 'A word to the admin' },
    ],
    { initialEntries: ['/app'] },
  )
  const page = render(withApp(<RouterProvider router={router} />))
  const acknowledged = () =>
    requests.map(({ route }) => route).filter((route) => route.startsWith('PUT'))
  return { ...page, acknowledged }
}

const warning = async (name = 'Tu as reçu un blâme') =>
  within(await screen.findByRole('dialog', { name }))
const press = (name: string) => userEvent.click(screen.getByRole('button', { name }))

describe('StrikeWarning', () => {
  afterEach(() => vi.unstubAllGlobals())

  it('says why the strike was given, until when it counts and what comes next', async () => {
    const { container } = open([strikeWith()])
    const sheet = await warning()
    expect(sheet.getByText('Faux ajout : Canular Cerise')).toBeInTheDocument()
    expect(sheet.getByText(/Ce blâme ne comptera plus à partir du 28 juin/)).toBeInTheDocument()
    expect(
      sheet.getByText(/Si tu en reçois un autre, tu ne pourras plus rien ajouter/),
    ).toBeInTheDocument()
    expect(await axe(container)).toHaveNoViolations()
  })

  it('says until when the additions are blocked', async () => {
    open([
      strikeWith({ isAcknowledged: true }),
      strikeWith({
        id: 'strike-2',
        reason: 'offensiveContent',
        beerName: null,
        rank: 2,
        additionsBlockedUntil: '2027-02-01T12:00:00Z',
      }),
    ])
    const sheet = await warning('Tu as reçu un 2e blâme')
    expect(sheet.getByText('Contenu offensant')).toBeInTheDocument()
    expect(
      sheet.getByText('Tu ne peux plus rien ajouter au catalogue jusqu’au 1er février.'),
    ).toBeInTheDocument()
    expect(
      sheet.getByText('Si tu en reçois un autre, ton compte sera suspendu.'),
    ).toBeInTheDocument()
  })

  it('shows nothing once every strike was read', async () => {
    open([strikeWith({ isAcknowledged: true })])
    await waitFor(() => expect(fetch).toHaveBeenCalled())
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })

  it('leaves once the member understood', async () => {
    const { acknowledged } = open([strikeWith()])
    await warning()
    await press('J’ai compris')
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
    expect(acknowledged()).toEqual([ACKNOWLEDGE])
  })

  it('shows two strikes one after the other', async () => {
    open([strikeWith(), strikeWith({ id: 'strike-2', rank: 2 })])
    await warning()
    await press('J’ai compris')
    const next = await warning('Tu as reçu un 2e blâme')
    expect(next.getByRole('button', { name: 'J’ai compris' })).toBeInTheDocument()
  })

  it('leads to the admin, and counts the strike as read', async () => {
    const { acknowledged } = open([strikeWith()])
    await warning()
    await press('Écrire à l’admin')
    expect(await screen.findByText('A word to the admin')).toBeInTheDocument()
    expect(acknowledged()).toEqual([ACKNOWLEDGE])
  })

  it('comes back at the next opening when the member only closes it', async () => {
    const { acknowledged } = open([strikeWith()])
    await warning()
    await press('Fermer')
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
    expect(acknowledged()).toEqual([])
  })

  it('leaves when the admin took the strike back in the meantime', async () => {
    let strikes = [strikeWith()]
    open([], {
      'GET /me/strikes': () => Response.json(strikes),
      [ACKNOWLEDGE]: () => {
        strikes = []
        return refusal(404, 'unexpected')()
      },
    })
    await warning()
    await press('J’ai compris')
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
  })

  it('stays when the answer does not go through', async () => {
    open([strikeWith()], { [ACKNOWLEDGE]: refusal(500, 'unexpected') })
    await warning()
    await press('J’ai compris')
    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Ça n’a pas marché, et c’est nous les boulets.',
    )
  })
})
