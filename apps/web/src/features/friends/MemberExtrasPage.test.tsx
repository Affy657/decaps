import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { axe } from 'vitest-axe'
import { keepLanguageChoice } from '@/shared/i18n/languages'
import type { MemberExtra } from '@/shared/api/client'
import { heldAnswer, SAMPLE_PROFILE, stubApi } from '@/shared/test/answers'
import { openFriends } from './openFriends'
import { memberExtraWith, profileWith } from './testFriends'

const ADDRESS = '/app/members/Lucas/extras'
const CITRON = memberExtraWith('Turbo Mouette Citron', 4.5)
const ORIGINAL = memberExtraWith('Turbo Mouette Original', null)

const answerWith = (extras: readonly MemberExtra[] | Promise<Response>) =>
  stubApi({
    'GET /me': () => Response.json(SAMPLE_PROFILE),
    'GET /members/Lucas': () => Response.json(profileWith()),
    'GET /members/Lucas/extras': () => (extras instanceof Promise ? extras : Response.json(extras)),
  })

describe('MemberExtrasPage', () => {
  beforeEach(() => {
    localStorage.clear()
    keepLanguageChoice('fr')
  })
  afterEach(() => vi.unstubAllGlobals())

  it('shows the cans of the member with their ratings, and nothing to change', async () => {
    answerWith([CITRON, ORIGINAL])
    const { container } = openFriends(ADDRESS)
    const cans = within(await screen.findByRole('list', { name: 'Hors-\u2060série de Lucas' }))
    expect(cans.getAllByRole('img').map(({ ariaLabel }) => ariaLabel)).toEqual([
      'Turbo Mouette Citron, note 4,5 sur 5',
      'Turbo Mouette Original',
    ])
    expect(cans.queryByRole('button')).not.toBeInTheDocument()
    expect(
      screen.getByRole('heading', { name: 'Hors-\u2060série de Lucas', level: 1 }),
    ).toBeInTheDocument()
    expect(await axe(container)).toHaveNoViolations()
  })

  it('searches among the cans', async () => {
    answerWith([CITRON, ORIGINAL])
    openFriends(ADDRESS)
    await userEvent.click(await screen.findByRole('button', { name: 'Chercher une canette' }))
    await userEvent.type(screen.getByRole('searchbox'), 'citron')
    expect(screen.queryByRole('img', { name: 'Turbo Mouette Original' })).not.toBeInTheDocument()
    expect(screen.getByRole('img', { name: /^Turbo Mouette Citron/ })).toBeInTheDocument()
  })

  it('says that the member has no can', async () => {
    answerWith([])
    openFriends(ADDRESS)
    expect(await screen.findByRole('heading', { name: 'Que de la bière, ici' })).toBeInTheDocument()
  })

  it('waits for the cans', async () => {
    const extras = heldAnswer()
    answerWith(extras.promise)
    openFriends(ADDRESS)
    expect(await screen.findByText('Ses hors-\u2060série arrivent.')).toBeInTheDocument()
    extras.release(Response.json([CITRON]))
    expect(await screen.findByRole('img', { name: /^Turbo Mouette Citron/ })).toBeInTheDocument()
  })

  it('goes back to the profile when it is the first screen opened', async () => {
    answerWith([CITRON])
    const { router } = openFriends(ADDRESS)
    await screen.findByRole('img', { name: /^Turbo Mouette Citron/ })
    await userEvent.click(screen.getByRole('button', { name: 'Retour' }))
    expect(router.state.location.pathname).toBe('/app/members/Lucas')
  })
})
