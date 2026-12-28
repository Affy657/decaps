import { act, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { axe } from 'vitest-axe'
import { heldAnswer, refusal, SAMPLE_PROFILE, stubApi } from '@/shared/test/answers'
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

  it.each([
    ['a member', false],
    ['the admin', true],
  ])('ends with the date they joined, for %s', async (_, isAdmin) => {
    answerWith(profileWith(), isAdmin)
    openFriends('/app/members/Lucas')
    await screen.findByText('Membre depuis oct. 2026')
    expect(screen.getByRole('main')).toHaveTextContent(/Membre depuis oct\. 2026$/)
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
    const pipeau = favorites.getByRole('link', { name: 'Pipeau, canette 50 cl' })
    expect(pipeau).toHaveTextContent('50 cl')
    expect(pipeau).toHaveAttribute('href', '/app/collection/pipeau')
    expect(pipeau.querySelector('image')).toHaveAttribute('href', catalogPhoto.small)
  })

  it('reports a member, without a word to them', async () => {
    const requests = stubApi({
      'GET /members/Lucas': () => Response.json(profileWith({ description: 'Bonjour' })),
      'POST /members/Lucas/reports': () => new Response(null, { status: 204 }),
    })
    const { container } = openFriends('/app/members/Lucas')
    await userEvent.click(await screen.findByRole('button', { name: 'Signaler Lucas' }))
    const sheet = within(screen.getByRole('dialog', { name: /signaler/ }))
    const choices = sheet.getAllByRole('radio').map((radio) => radio.closest('label')?.textContent)
    expect(choices).toEqual(['Son pseudo', 'Sa description'])
    await userEvent.click(
      sheet.getByRole('button', { name: 'En savoir plus : Que veux-\u2060tu signaler ?' }),
    )
    expect(
      sheet.getByText(
        'Lucas ne saura pas que ça vient de toi. Si tu signales quelqu’un juste pour l’embêter, tu peux recevoir un blâme.',
      ),
    ).toBeInTheDocument()
    expect(sheet.getByRole('radio', { name: 'Son pseudo' })).toBeChecked()
    await userEvent.click(sheet.getByRole('radio', { name: 'Sa description' }))
    expect(await axe(container)).toHaveNoViolations()
    await userEvent.click(sheet.getByRole('button', { name: 'Envoyer le signalement' }))
    expect(await screen.findByRole('dialog', { name: 'Signalement envoyé' })).toBeInTheDocument()
    expect(requests.at(-1)).toEqual({
      route: 'POST /members/Lucas/reports',
      body: { subject: 'description' },
    })
  })

  it('offers to report a photo, and says when the report is not sent', async () => {
    stubApi({
      'GET /members/Lucas': () => Response.json(profileWith({ photo: '/photos/lucas.jpg' })),
      'POST /members/Lucas/reports': refusal(404, 'unknownMember'),
    })
    openFriends('/app/members/Lucas')
    await userEvent.click(await screen.findByRole('button', { name: 'Signaler Lucas' }))
    expect(screen.getByRole('radio', { name: 'Sa photo de profil' })).toBeChecked()
    await userEvent.click(screen.getByRole('button', { name: 'Envoyer le signalement' }))
    expect(
      await screen.findByText('Ce membre n’existe pas, ou il a supprimé son compte.'),
    ).toBeInTheDocument()
  })

  it('leads from a color to the beers of the member that have it', async () => {
    answerWith(
      profileWith({
        colors: [
          { color: 'blonde', beerCount: 2 },
          { color: null, beerCount: 1 },
        ],
      }),
    )
    openFriends('/app/members/Lucas')
    const colors = within(await screen.findByRole('list', { name: '3 bières' }))
    expect(colors.getAllByRole('link').map((color) => color.getAttribute('href'))).toEqual([
      '/app/members/Lucas/collection?filters=blonde',
    ])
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

  it('keeps the choice when an older answer arrives after it', async () => {
    const older = heldAnswer()
    const answers = [Promise.resolve(Response.json(profileWith())), older.promise]
    const server = { followed: false }
    stubApi({
      'GET /me': () => Response.json(SAMPLE_PROFILE),
      'GET /members/Lucas': () => answers.shift() ?? Response.json(profileWith(server)),
      'PUT /me/following/Lucas': () => {
        server.followed = true
        return new Response(null, { status: 204 })
      },
    })
    const { client } = openFriends('/app/members/Lucas')
    const follow = await screen.findByRole('button', { name: 'Suivre Lucas' })
    act(() => void client.refetchQueries({ queryKey: ['friends'] }))
    await userEvent.click(follow)
    const followed = { name: 'Ne plus suivre Lucas' }
    expect(await screen.findByRole('button', followed)).toBeInTheDocument()
    await act(async () => {
      older.release(Response.json(profileWith()))
      await older.promise
    })
    expect(screen.getByRole('button', followed)).toBeInTheDocument()
  })

  it('sends the member to their own profile', async () => {
    stubApi({
      'GET /me': () => Response.json(SAMPLE_PROFILE),
      'GET /members/adrien': () => Response.json(profileWith()),
    })
    const { router } = openFriends('/app/members/adrien')
    await waitFor(() => expect(router.state.location.pathname).toBe('/app/profile'))
  })

  it('says when a member has rated nothing', async () => {
    answerWith(profileWith({ averageRating: null }))
    openFriends('/app/members/Lucas')
    expect(await screen.findByText('Pas encore de note')).toBeInTheDocument()
  })

  it('leads to the collection of the member', async () => {
    answerWith(profileWith())
    openFriends('/app/members/Lucas')
    expect(await screen.findByRole('link', { name: 'Sa collection' })).toHaveAttribute(
      'href',
      '/app/members/Lucas/collection',
    )
  })

  it('leads to the comparison of our collections', async () => {
    answerWith(profileWith())
    openFriends('/app/members/Lucas')
    expect(await screen.findByRole('link', { name: 'Comparer' })).toHaveAttribute(
      'href',
      '/app/members/Lucas/comparison',
    )
  })

  it('elides the name of a member that starts with a vowel', async () => {
    answerWith(profileWith({ username: 'Inès' }), true)
    openFriends('/app/members/Lucas')
    expect(await screen.findByRole('link', { name: 'Voir les ajouts d’Inès' })).toBeInTheDocument()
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
