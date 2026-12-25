import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { axe } from 'vitest-axe'
import type { FeedbackToCheck } from '@/shared/api/client'
import { refusal, stubApi } from '@/shared/test/answers'
import { openAdmin } from './openAdmin'
import { feedbackWith, reviewsWith } from './testReviews'

const HANDLING = 'PUT /admin/feedback/feedback-1/handling'
const noContent = () => new Response(null, { status: 204 })

function review(feedback: FeedbackToCheck = feedbackWith(), answer: () => Response = noContent) {
  const requests = stubApi({
    [HANDLING]: answer,
    'GET /admin/reviews': () => Response.json(reviewsWith({ feedback: [feedback] })),
  })
  const page = openAdmin('/app/admin/feedback/feedback-1')
  const changes = () => requests.filter(({ route }) => !route.startsWith('GET'))
  return { ...page, changes, address: () => page.router.state.location.pathname }
}

const handle = async () =>
  userEvent.click(await screen.findByRole('button', { name: 'Marquer comme traité' }))

describe('MemberFeedbackPage', () => {
  afterEach(() => vi.unstubAllGlobals())

  it('shows who wrote what, line by line', async () => {
    const { container } = review(feedbackWith({ text: 'Trier par marque.\nEt par style.' }))
    expect(
      await screen.findByRole('heading', { name: 'Retour d’un membre', level: 1 }),
    ).toBeInTheDocument()
    expect(await screen.findByRole('heading', { name: 'Lucas' })).toBeInTheDocument()
    expect(screen.getByText('Aujourd’hui, une idée')).toBeInTheDocument()
    expect(screen.getByText(/^Trier par marque/).textContent).toBe(
      'Trier par marque.\nEt par style.',
    )
    expect(screen.getByRole('link', { name: 'Voir son profil' })).toHaveAttribute(
      'href',
      '/app/members/Lucas',
    )
    expect(await axe(container)).toHaveNoViolations()
  })

  it.each([
    { kind: 'problem', words: 'Aujourd’hui, un problème' },
    { kind: 'other', words: 'Aujourd’hui, autre chose' },
  ] as const)('says that it is about $kind', async ({ kind, words }) => {
    review(feedbackWith({ kind }))
    expect(await screen.findByText(words)).toBeInTheDocument()
  })

  it('leaves the list once handled', async () => {
    const { changes, address } = review()
    await handle()
    await waitFor(() => expect(address()).toBe('/app/admin/reviews'))
    expect(changes()).toEqual([{ route: HANDLING, body: null }])
  })

  it('stays on the page when the server refuses', async () => {
    const { address } = review(feedbackWith(), refusal(500, 'unexpected'))
    await handle()
    expect(await screen.findByRole('alert')).toHaveTextContent('Un problème est survenu')
    expect(address()).toBe('/app/admin/feedback/feedback-1')
  })

  it('says when it is already handled', async () => {
    review(feedbackWith({ id: 'another' }))
    expect(await screen.findByRole('heading', { name: 'C’est déjà traité' })).toBeInTheDocument()
  })
})
