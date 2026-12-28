import { QueryClient } from '@tanstack/react-query'
import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { keepLanguageChoice } from '@/shared/i18n/languages'
import { loadPageTexts } from '@/shared/i18n/pageTexts'
import { PATHS } from '@/shared/paths'
import { refusal, SAMPLE_PROFILE, stubApi } from '@/shared/test/answers'
import { withClient } from '@/shared/test/withApp'
import { withTexts } from '@/shared/test/withTexts'
import { AdminLayout } from './AdminLayout'
import { clickButton } from './clickButton'
import { MemberAdditionsPage } from './MemberAdditionsPage'
import { gapsWith, memberAdditionsWith, reviewsWith, secondCheckWith } from './testReviews'

const BLOCK = 'PUT /admin/members/Lucas/addition-block'
const PROOF = 'POST /admin/second-check/proofs'
const done = () => new Response(null, { status: 204 })

function heldBack() {
  const network = { comeBack: (): void => undefined, isBack: Promise.resolve() }
  network.isBack = new Promise((resolve) => {
    network.comeBack = resolve
  })
  return network
}

function openMember(isBack = Promise.resolve()) {
  let isProven = false
  const requests = stubApi({
    'GET /me': () => Response.json({ ...SAMPLE_PROFILE, isAdmin: true }),
    'GET /admin/second-check': () => Response.json(secondCheckWith()),
    'GET /admin/reviews': () => Response.json(reviewsWith()),
    'GET /admin/catalog-gaps': () => Response.json(gapsWith()),
    'GET /admin/members/Lucas/additions': () => Response.json(memberAdditionsWith()),
    [BLOCK]: async () => {
      await isBack
      return isProven ? done() : refusal(403, 'secondCheckNeeded')()
    },
    [PROOF]: () => {
      isProven = true
      return done()
    },
  })
  keepLanguageChoice('fr')
  const loader = loadPageTexts
  const pages = [
    { path: `${PATHS.memberAdditions}/:username`, loader, Component: MemberAdditionsPage },
    { path: '*', element: null },
  ]
  const routes = [
    { path: PATHS.settings, element: null },
    { loader, Component: AdminLayout, children: pages },
  ]
  const router = createMemoryRouter(routes, {
    initialEntries: [`${PATHS.memberAdditions}/Lucas`],
  })
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } })
  render(withTexts(<RouterProvider router={router} />), { wrapper: withClient(client) })
  const calls = () =>
    requests.map(({ route }) => route).filter((route) => route === BLOCK || route === PROOF)
  return { router, client, calls }
}

async function block() {
  await clickButton('Bloquer ses ajouts')
  const question = await screen.findByRole('dialog', { name: 'Bloquer les ajouts de Lucas ?' })
  await userEvent.click(within(question).getByRole('button', { name: 'Bloquer ses ajouts' }))
}

async function askToBlock() {
  await block()
  return screen.findByRole('dialog', { name: 'Confirme avec un code' })
}

describe('a sensitive action', () => {
  afterEach(() => vi.unstubAllGlobals())

  it('asks for a code, then goes on by itself', async () => {
    const { calls } = openMember()
    const sheet = await askToBlock()
    await userEvent.type(within(sheet).getByLabelText('Code de ton appli'), '123456')
    await waitFor(() => expect(calls()).toEqual([BLOCK, PROOF, BLOCK]))
    await waitFor(() =>
      expect(screen.queryByRole('dialog', { name: 'Confirme avec un code' })).toBeNull(),
    )
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })

  it('does nothing when the code is not given', async () => {
    const { calls } = openMember()
    const sheet = await askToBlock()
    await userEvent.click(within(sheet).getByRole('button', { name: 'Fermer' }))
    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Il faut un nouveau code de ton appli pour faire ça.',
    )
    expect(calls()).toEqual([BLOCK])
  })

  it('gives up when the admin leaves the page', async () => {
    const { calls, router } = openMember()
    await askToBlock()
    await router.navigate(PATHS.reviews)
    await waitFor(() =>
      expect(screen.queryByRole('dialog', { name: 'Confirme avec un code' })).toBeNull(),
    )
    expect(calls()).toEqual([BLOCK])
  })

  it.each([PATHS.reviews, PATHS.settings])(
    'asks nothing when the refusal comes once the admin is on %s',
    async (address) => {
      const network = heldBack()
      const { calls, router, client } = openMember(network.isBack)
      await block()
      await waitFor(() => expect(calls()).toEqual([BLOCK]))
      await router.navigate(address)
      await waitFor(() => expect(screen.queryByRole('heading', { name: 'Lucas' })).toBeNull())
      network.comeBack()
      await waitFor(() => expect(client.isMutating()).toBe(0))
      expect(screen.queryByRole('dialog', { name: 'Confirme avec un code' })).toBeNull()
    },
  )
})
