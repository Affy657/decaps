import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { axe } from 'vitest-axe'
import { refusal, SAMPLE_PROFILE, stubApi } from '@/shared/test/answers'
import { openFriends } from './openFriends'
import { profileWith } from './testFriends'

const answerWith = (profile: unknown, isAdmin = false) =>
  stubApi({
    'GET /me': () => Response.json({ ...SAMPLE_PROFILE, isAdmin }),
    'GET /members/Lucas': () => Response.json(profile),
    'PUT /me/following/Lucas': () => new Response(null, { status: 204 }),
  })

describe('MemberPage', () => {
  afterEach(() => vi.unstubAllGlobals())

  it('shows the statistics of a member, every color included', async () => {
    answerWith(profileWith())
    const { container } = openFriends('/app/members/Lucas')
    expect(await screen.findByRole('heading', { name: 'Lucas', level: 1 })).toBeInTheDocument()
    expect(screen.getByText('Membre depuis oct. 2026')).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: '3 bières' })).toBeInTheDocument()
    const colors = within(screen.getByRole('list', { name: '3 bières' })).getAllByRole('listitem')
    expect(colors.map((color) => color.textContent)).toEqual([
      '2Blondes',
      '0Blanches',
      '0Ambrées',
      '0Rouges',
      '0Brunes',
      '1Noires',
    ])
    expect(screen.getByText('3,8')).toBeInTheDocument()
    expect(screen.getByText('4 formats')).toBeInTheDocument()
    expect(screen.getByText('Niveau 2')).toBeInTheDocument()
    expect(await axe(container)).toHaveNoViolations()
  })

  it('introduces a member with their words and their favorites', async () => {
    const catalogPhoto = { small: '/api/photos/pipeau/small', large: '/api/photos/pipeau/large' }
    const favorite = {
      beerId: 'pipeau',
      beerName: 'Pipeau',
      beerColor: null,
      format: 'can50' as const,
      catalogPhoto,
    }
    answerWith(profileWith({ description: 'Si c’est belge, je prends.', favorites: [favorite] }))
    openFriends('/app/members/Lucas')
    expect(await screen.findByText('Si c’est belge, je prends.')).toBeInTheDocument()
    const favorites = within(screen.getByRole('list', { name: 'Ses favoris' }))
    const pipeau = favorites.getByRole('listitem', { name: 'Pipeau' })
    expect(pipeau.querySelector('image')).toHaveAttribute('href', catalogPhoto.small)
  })

  it('counts the beers whose color is not known yet', async () => {
    answerWith(profileWith({ colors: [{ color: null, beerCount: 3 }] }))
    openFriends('/app/members/Lucas')
    const colors = within(await screen.findByRole('list', { name: '3 bières' }))
    expect(colors.getAllByRole('listitem').at(-1)).toHaveTextContent('3À préciser')
  })

  it('follows the member', async () => {
    answerWith(profileWith())
    openFriends('/app/members/Lucas')
    await userEvent.click(await screen.findByRole('button', { name: 'Suivre Lucas' }))
    expect(await screen.findByRole('button', { name: 'Ne plus suivre Lucas' })).toBeInTheDocument()
  })

  it('says when a member has rated nothing', async () => {
    answerWith(profileWith({ averageRating: null }))
    openFriends('/app/members/Lucas')
    expect(await screen.findByText('Pas encore de note')).toBeInTheDocument()
  })

  it('leads the admin alone to what the member added', async () => {
    answerWith(profileWith(), true)
    openFriends('/app/members/Lucas')
    expect(await screen.findByRole('link', { name: 'Voir les ajouts de Lucas' })).toHaveAttribute(
      'href',
      '/app/admin/members/Lucas',
    )
  })

  it('hides the additions from the other members', async () => {
    const requests = answerWith(profileWith())
    openFriends('/app/members/Lucas')
    await screen.findByRole('heading', { name: 'Lucas', level: 1 })
    await vi.waitFor(() => expect(requests).toHaveLength(2))
    expect(screen.queryByRole('link', { name: /Voir les ajouts/ })).not.toBeInTheDocument()
  })

  it('leads back to my friends when the member does not exist', async () => {
    stubApi({ 'GET /members/Lucas': refusal(404, 'unknownMember') })
    openFriends('/app/members/Lucas')
    expect(
      await screen.findByRole('heading', { name: 'Ce membre n’existe pas' }),
    ).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Voir mes amis' })).toHaveAttribute(
      'href',
      '/app/friends',
    )
  })
})
