import { act, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { axe } from 'vitest-axe'
import { profileKey } from '@/shared/api/friendKeys'
import { refusal, SAMPLE_PROFILE, stubApi } from '@/shared/test/answers'
import { openFriends } from './openFriends'
import { memberWith } from './testFriends'

const title = () => screen.findByRole('heading', { level: 1 })

describe('FollowingPage', () => {
  afterEach(() => vi.unstubAllGlobals())

  it('keeps a member in sight after unfollowing, so that a slip can be undone', async () => {
    stubApi({
      'GET /me/following': () => Response.json([memberWith(), memberWith({ username: 'Manon' })]),
      'DELETE /me/following/Manon': () => new Response(null, { status: 204 }),
    })
    const { container } = openFriends('/app/friends/following')
    await userEvent.click(await screen.findByRole('button', { name: 'Ne plus suivre Manon' }))
    expect(await screen.findByRole('button', { name: 'Suivre Manon' })).toBeInTheDocument()
    expect(await title()).toHaveTextContent('1 ami')
    expect(await axe(container)).toHaveNoViolations()
  })

  it('keeps them in sight even after the page of a member who is gone', async () => {
    let friends = [memberWith({ username: 'Manon' })]
    stubApi({
      'GET /members/Lucas': refusal(404, 'unknownMember'),
      'GET /me/following': () => Response.json(friends),
      'DELETE /me/following/Manon': () => {
        friends = []
        return new Response(null, { status: 204 })
      },
    })
    const { router, client } = openFriends('/app/members/Lucas')
    await waitFor(() => expect(client.getQueryState(profileKey('Lucas'))?.status).toBe('error'))
    await act(() => router.navigate('/app/friends/following'))
    await userEvent.click(await screen.findByRole('button', { name: 'Ne plus suivre Manon' }))
    expect(await screen.findByRole('button', { name: 'Suivre Manon' })).toBeInTheDocument()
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
    const requests = stubApi({
      'GET /me/followers': () =>
        Response.json([memberWith({ followed: false }), memberWith({ username: 'Manon' })]),
      'PUT /me/following/Lucas': () => new Response(null, { status: 204 }),
    })
    const { container } = openFriends('/app/friends/followers')
    await userEvent.click(await screen.findByRole('button', { name: 'Suivre Lucas' }))
    expect(await screen.findByRole('button', { name: 'Ne plus suivre Lucas' })).toBeInTheDocument()
    expect(await title()).toHaveTextContent('2 te suivent')
    expect(requests.at(-1)?.route).toBe('PUT /me/following/Lucas')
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
    expect(await title()).toHaveTextContent('14 te suivent')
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
