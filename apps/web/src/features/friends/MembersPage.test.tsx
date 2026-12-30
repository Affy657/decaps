import { act, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { axe } from 'vitest-axe'
import { SAMPLE_PROFILE, stubApi } from '@/shared/test/answers'
import { openFriends } from './openFriends'
import { memberWith } from './testFriends'

const PROFILE_ROUTE = { 'GET /me': () => Response.json(SAMPLE_PROFILE) }

const count = (name: string) => screen.findByRole('link', { name })

const neverAnswered = () => new Promise<Response>(() => undefined)

describe('FollowingPage', () => {
  afterEach(() => vi.unstubAllGlobals())

  it('lists who I follow under both counts, and leads to each of them', async () => {
    stubApi({
      ...PROFILE_ROUTE,
      'GET /me/following': () => Response.json([memberWith(), memberWith({ username: 'Manon' })]),
      'GET /me/followers': () => Response.json([memberWith()]),
    })
    const { container } = openFriends('/app/friends/following')
    expect(await screen.findByRole('link', { name: 'Manon, 41 bières' })).toHaveAttribute(
      'href',
      '/app/members/Manon',
    )
    expect(await count('2 abonnements')).toHaveAttribute('aria-current', 'page')
    expect(await count('1 abonné')).not.toHaveAttribute('aria-current')
    expect(screen.queryByRole('button', { name: /uivre / })).not.toBeInTheDocument()
    expect(await axe(container)).toHaveNoViolations()
  })

  it('switches to who follows me without a step more in the history', async () => {
    stubApi({
      ...PROFILE_ROUTE,
      'GET /me/following': () => Response.json([memberWith()]),
      'GET /me/followers': () => Response.json([memberWith({ username: 'Manon' })]),
    })
    const { router } = openFriends('/app/friends/search')
    await act(() => router.navigate('/app/friends/following'))
    await userEvent.click(await count('1 abonné'))
    expect(await screen.findByRole('link', { name: 'Manon, 41 bières' })).toBeInTheDocument()
    await act(() => router.navigate(-1))
    expect(router.state.location.pathname).toBe('/app/friends/search')
  })

  it('names both counts before they are known', async () => {
    stubApi({
      ...PROFILE_ROUTE,
      'GET /me/following': neverAnswered,
      'GET /me/followers': neverAnswered,
    })
    openFriends('/app/friends/following')
    expect(await count('abonnements')).toBeInTheDocument()
    expect(await count('abonnés')).toBeInTheDocument()
  })

  it('leads to the search when I follow nobody', async () => {
    stubApi({ 'GET /me/following': () => Response.json([]) })
    openFriends('/app/friends/following')
    expect(await screen.findByRole('heading', { name: 'Tu ne suis personne' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Trouver un ami' })).toBeInTheDocument()
  })
})

describe('FollowersPage', () => {
  afterEach(() => vi.unstubAllGlobals())

  it('counts who follows me and lets me follow them back', async () => {
    const followed = [memberWith({ username: 'Manon' })]
    const requests = stubApi({
      ...PROFILE_ROUTE,
      'GET /me/followers': () =>
        Response.json([memberWith({ followed: false }), memberWith({ username: 'Manon' })]),
      'GET /me/following': () => Response.json(followed),
      'PUT /me/following/Lucas': () => {
        followed.push(memberWith())
        return new Response(null, { status: 204 })
      },
    })
    const { container } = openFriends('/app/friends/followers')
    expect(await count('1 abonnement')).toBeInTheDocument()
    await userEvent.click(await screen.findByRole('button', { name: 'Suivre Lucas' }))
    expect(await screen.findByRole('button', { name: 'Ne plus suivre Lucas' })).toBeInTheDocument()
    expect(await count('2 abonnés')).toHaveAttribute('aria-current', 'page')
    expect(screen.getAllByRole('button', { name: /uivre / })).toHaveLength(1)
    expect(await count('2 abonnements')).toBeInTheDocument()
    expect(requests.map(({ route }) => route)).toContain('PUT /me/following/Lucas')
    expect(await axe(container)).toHaveNoViolations()
  })

  it('says how to be found when nobody follows me', async () => {
    stubApi({
      'GET /me': () => Response.json(SAMPLE_PROFILE),
      'GET /me/followers': () => Response.json([]),
    })
    openFriends('/app/friends/followers')
    expect(
      await screen.findByRole('heading', {
        name: 'Personne à tes trousses',
      }),
    ).toBeInTheDocument()
    expect(await screen.findByRole('button', { name: 'Partager mon lien' })).toBeInTheDocument()
  })

  it('searches a long list by username', async () => {
    const members = Array.from({ length: 13 }, (_, place) =>
      memberWith({ username: `Lucas${place}` }),
    )
    stubApi({ 'GET /me/followers': () => Response.json([...members, memberWith()]) })
    const { container } = openFriends('/app/friends/followers')
    const field = await screen.findByRole('searchbox', { name: 'Chercher par pseudo' })
    await userEvent.type(field, 'lucas12')
    expect(screen.getByRole('listitem')).toHaveTextContent('Lucas12')
    expect(screen.getByText('1 résultat')).toBeInTheDocument()
    expect(await count('14 abonnés')).toBeInTheDocument()
    expect(await axe(container)).toHaveNoViolations()
    await userEvent.type(field, '34')
    expect(screen.queryByRole('listitem')).not.toBeInTheDocument()
    expect(screen.getAllByText('Inconnu au comptoir')[0]).toHaveAttribute('aria-live', 'polite')
  })

  it('finds the search again after a look at a member', async () => {
    const members = Array.from({ length: 13 }, (_, place) =>
      memberWith({ username: `Lucas${place}` }),
    )
    stubApi({ 'GET /me/followers': () => Response.json(members) })
    openFriends('/app/friends/followers?search=lucas12')
    expect(await screen.findByRole('searchbox')).toHaveValue('lucas12')
    expect(screen.getByRole('listitem')).toHaveTextContent('Lucas12')
  })

  it('leaves the search out of a short list', async () => {
    stubApi({ 'GET /me/followers': () => Response.json([memberWith()]) })
    openFriends('/app/friends/followers')
    expect(await screen.findByRole('listitem')).toBeInTheDocument()
    expect(screen.queryByRole('searchbox')).not.toBeInTheDocument()
  })
})
