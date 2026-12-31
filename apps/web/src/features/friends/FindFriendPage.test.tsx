import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { axe } from 'vitest-axe'
import { heldAnswer, refusal, SAMPLE_PROFILE, stubApi } from '@/shared/test/answers'
import { removeVibrator, stubVibrator } from '@/shared/test/vibrator'
import { openFriends } from './openFriends'
import { memberWith } from './testFriends'

const LUCAS = memberWith({ username: 'Lucas', beerCount: 41, followed: true })
const LUCIE = memberWith({ username: 'Lucie', beerCount: 9, followed: false })

const field = () => screen.getByRole('searchbox', { name: 'Chercher par pseudo' })

describe('FindFriendPage', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
    removeVibrator()
  })

  it('finds members once the typing settles, and keeps the search in the address', async () => {
    const requests = stubApi({ 'GET /members': () => Response.json([LUCAS, LUCIE]) })
    const { router } = openFriends('/app/friends/search')
    expect(field()).toHaveFocus()
    await userEvent.type(field(), 'luc')
    expect(await screen.findByRole('link', { name: 'Lucas, 41 bières' })).toHaveAttribute(
      'href',
      '/app/members/Lucas',
    )
    expect(screen.getByRole('link', { name: 'Lucie, 9 bières' })).toBeInTheDocument()
    expect(requests).toHaveLength(1)
    expect(router.state.location.search).toBe('?username=luc')
  })

  it('offers to scan the QR code of a friend until something is typed', async () => {
    stubApi({ 'GET /members': () => Response.json([LUCIE]) })
    openFriends('/app/friends/search')
    const scan = screen.getByRole('link', { name: 'Scanner son QR code' })
    expect(scan).toHaveAttribute('href', '/app/scan')
    await userEvent.type(field(), 'luc')
    expect(scan).not.toBeInTheDocument()
  })

  it('is accessible before a search', async () => {
    const { container } = openFriends('/app/friends/search')
    expect(await axe(container)).toHaveNoViolations()
  })

  it('takes back the search of the address', async () => {
    stubApi({ 'GET /members': () => Response.json([LUCIE]) })
    openFriends('/app/friends/search?username=luc')
    expect(field()).toHaveValue('luc')
    expect(await screen.findByRole('link', { name: 'Lucie, 9 bières' })).toBeInTheDocument()
  })

  it('goes back to my friends when the search was the first page opened', async () => {
    stubApi({ 'GET /members': () => Response.json([]) })
    const { router } = openFriends('/app/friends/search')
    await userEvent.type(field(), 'zoe')
    await userEvent.click(screen.getByRole('button', { name: 'Retour' }))
    await waitFor(() => expect(router.state.location.pathname).toBe('/app/friends'))
  })

  it('asks for two letters before searching', async () => {
    const requests = stubApi({})
    openFriends('/app/friends/search')
    expect(screen.queryByText(/Tape au moins/)).not.toBeInTheDocument()
    await userEvent.type(field(), 'l')
    expect(screen.getByText('Tape au moins 2 lettres de son pseudo.')).toBeInTheDocument()
    expect(requests).toHaveLength(0)
  })

  it('does not say that nobody was found while it looks for another username', async () => {
    const second = heldAnswer()
    let isFirst = true
    stubApi({
      'GET /members': () => {
        if (!isFirst) return second.promise
        isFirst = false
        return Response.json([])
      },
    })
    openFriends('/app/friends/search?username=lx')
    expect(await screen.findByRole('heading', { name: 'Inconnu au comptoir' })).toBeInTheDocument()
    await userEvent.clear(field())
    await userEvent.type(field(), 'luc')
    await waitFor(() => expect(isFirst).toBe(false))
    await waitFor(() =>
      expect(
        screen.queryByRole('heading', { name: 'Inconnu au comptoir' }),
      ).not.toBeInTheDocument(),
    )
    second.release(Response.json([LUCAS]))
    expect(await screen.findByRole('link', { name: 'Lucas, 41 bières' })).toBeInTheDocument()
  })

  it('says when nobody has that username', async () => {
    stubApi({
      'GET /me': () => Response.json(SAMPLE_PROFILE),
      'GET /members': () => Response.json([]),
    })
    const { container } = openFriends('/app/friends/search?username=zoee')
    expect(await screen.findByRole('heading', { name: 'Inconnu au comptoir' })).toBeVisible()
    expect(container.querySelector('[aria-live="polite"]')).toHaveTextContent(
      /^Inconnu au comptoir\. .*Vérifie l’orthographe/,
    )
    expect(await screen.findByRole('button', { name: 'Partager mon lien' })).toBeInTheDocument()
    expect(await axe(container)).toHaveNoViolations()
  })

  it('follows, then unfollows, from the result', async () => {
    const vibrator = stubVibrator()
    const requests = stubApi({
      'GET /members': () => Response.json([LUCIE]),
      'PUT /me/following/Lucie': () => new Response(null, { status: 204 }),
      'DELETE /me/following/Lucie': () => new Response(null, { status: 204 }),
    })
    openFriends('/app/friends/search?username=luc')
    await userEvent.click(await screen.findByRole('button', { name: 'Suivre Lucie' }))
    await userEvent.click(await screen.findByRole('button', { name: 'Ne plus suivre Lucie' }))
    expect(await screen.findByRole('button', { name: 'Suivre Lucie' })).toBeInTheDocument()
    expect(requests.map(({ route }) => route)).toEqual([
      'GET /members',
      'PUT /me/following/Lucie',
      'DELETE /me/following/Lucie',
    ])
    expect(vibrator).toHaveBeenCalledTimes(2)
  })

  it('says why a member could not be followed', async () => {
    const vibrator = stubVibrator()
    stubApi({
      'GET /members': () => Response.json([LUCIE]),
      'PUT /me/following/Lucie': refusal(404, 'unknownMember'),
    })
    openFriends('/app/friends/search?username=luc')
    await userEvent.click(await screen.findByRole('button', { name: 'Suivre Lucie' }))
    expect(await screen.findByRole('alert')).toHaveTextContent('Ce membre n’existe pas')
    expect(vibrator).toHaveBeenCalledOnce()
    expect(screen.getByRole('button', { name: 'Suivre Lucie' })).toBeInTheDocument()
  })

  it('is accessible with results', async () => {
    stubApi({ 'GET /members': () => Response.json([LUCAS, LUCIE]) })
    const { container } = openFriends('/app/friends/search?username=luc')
    await screen.findByRole('link', { name: 'Lucie, 9 bières' })
    expect(await axe(container)).toHaveNoViolations()
  })
})
