import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { axe } from 'vitest-axe'
import { keepCopy } from '@/shared/api/copies'
import { heldAnswer, refusal, SAMPLE_PROFILE, stubApi } from '@/shared/test/answers'
import { removeVibrator, stubVibrator } from '@/shared/test/vibrator'
import { openProfile } from './testProfile'

const EDIT = '/app/profile/edit'

function answerWith(edit: () => Response) {
  return stubApi({
    'GET /me': () => Response.json({ ...SAMPLE_PROFILE, description: 'Les blondes.' }),
    'GET /me/collection': () => new Response(null, { status: 500 }),
    'PATCH /me': edit,
  })
}

const changesIn = (requests: ReturnType<typeof stubApi>) =>
  requests.filter(({ route }) => route === 'PATCH /me').map(({ body }) => body)

describe('EditProfilePage', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
    removeVibrator()
  })

  it('starts from the profile that I have', async () => {
    answerWith(() => Response.json(SAMPLE_PROFILE))
    const { container } = openProfile(EDIT)
    expect(await screen.findByRole('textbox', { name: 'Pseudo' })).toHaveValue('Adrien')
    expect(screen.getByRole('radio', { name: 'Verte' })).toBeChecked()
    expect(screen.getByRole('textbox', { name: 'Description' })).toHaveValue('Les blondes.')
    expect(screen.getByText('12 sur 80')).toBeInTheDocument()
    expect(await axe(container)).toHaveNoViolations()
  })

  it('answers under the finger when I pick a badge', async () => {
    const vibrator = stubVibrator()
    answerWith(() => Response.json(SAMPLE_PROFILE))
    openProfile(EDIT)
    await userEvent.click(await screen.findByRole('radio', { name: 'Rouge' }))
    expect(vibrator).toHaveBeenCalledOnce()
  })

  it('saves what I changed, then shows my profile', async () => {
    const edited = { ...SAMPLE_PROFILE, username: 'Adri', badgeColor: 'red', description: 'Tout.' }
    const requests = answerWith(() => Response.json(edited))
    const { address } = openProfile(EDIT)
    const username = await screen.findByRole('textbox', { name: 'Pseudo' })
    await userEvent.clear(username)
    await userEvent.type(username, ' Adri ')
    await userEvent.click(screen.getByRole('radio', { name: 'Rouge' }))
    const description = screen.getByRole('textbox', { name: 'Description' })
    await userEvent.clear(description)
    await userEvent.type(description, 'Tout.')
    await userEvent.click(screen.getByRole('button', { name: 'Enregistrer' }))
    expect(await screen.findByRole('heading', { name: 'Adri' })).toBeInTheDocument()
    expect(address()).toBe('/app/profile')
    expect(changesIn(requests)).toEqual([
      { username: 'Adri', badgeColor: 'red', description: 'Tout.' },
    ])
  })

  it('follows the server where I changed nothing, when it knows more than the phone', async () => {
    keepCopy('profile', { ...SAMPLE_PROFILE, username: 'Ancien', description: 'Rien.' })
    const server = heldAnswer()
    stubApi({
      'GET /me': () => server.promise,
      'GET /me/collection': () => new Response(null, { status: 500 }),
    })
    openProfile(EDIT)
    expect(screen.getByRole('textbox', { name: 'Pseudo' })).toHaveValue('Ancien')
    await userEvent.type(screen.getByRole('textbox', { name: 'Description' }), ' Si.')
    server.release(Response.json(SAMPLE_PROFILE))
    await waitFor(() =>
      expect(screen.getByRole('textbox', { name: 'Pseudo' })).toHaveValue('Adrien'),
    )
    expect(screen.getByRole('textbox', { name: 'Description' })).toHaveValue('Rien. Si.')
  })

  it('stops a username at the longest one that the server takes', async () => {
    answerWith(() => Response.json(SAMPLE_PROFILE))
    openProfile(EDIT)
    const username = await screen.findByRole('textbox', { name: 'Pseudo' })
    await userEvent.clear(username)
    await userEvent.type(username, 'W'.repeat(25))
    expect(username).toHaveValue('W'.repeat(20))
  })

  it('sends no username when I leave mine as it is', async () => {
    const requests = answerWith(() => Response.json(SAMPLE_PROFILE))
    openProfile(EDIT)
    await userEvent.click(await screen.findByRole('radio', { name: 'Rouge' }))
    await userEvent.click(screen.getByRole('button', { name: 'Enregistrer' }))
    await screen.findByRole('heading', { name: 'Adrien' })
    expect(changesIn(requests)).toEqual([
      { username: null, badgeColor: 'red', description: 'Les blondes.' },
    ])
  })

  it('warns before leaving what I wrote, then lets me stay or leave', async () => {
    const requests = answerWith(() => Response.json(SAMPLE_PROFILE))
    const { container, address } = openProfile(EDIT)
    await userEvent.type(await screen.findByRole('textbox', { name: 'Description' }), ' Et tout.')
    await userEvent.click(screen.getByRole('button', { name: 'Retour' }))
    const warning = await screen.findByRole('dialog', { name: 'Partir sans enregistrer ?' })
    expect(address()).toBe(EDIT)
    expect(await axe(container)).toHaveNoViolations()
    await userEvent.click(within(warning).getByRole('button', { name: 'Rester ici' }))
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(screen.getByRole('textbox', { name: 'Description' })).toHaveValue(
      'Les blondes. Et tout.',
    )
    await userEvent.click(screen.getByRole('button', { name: 'Retour' }))
    await userEvent.click(await screen.findByRole('button', { name: 'Partir sans enregistrer' }))
    await waitFor(() => expect(address()).toBe('/app/profile'))
    expect(changesIn(requests)).toEqual([])
  })

  it('lets me leave at once when I changed nothing', async () => {
    answerWith(() => Response.json(SAMPLE_PROFILE))
    const { address } = openProfile(EDIT)
    const username = await screen.findByRole('textbox', { name: 'Pseudo' })
    await userEvent.type(username, 'x{backspace}')
    await userEvent.click(screen.getByRole('button', { name: 'Retour' }))
    await waitFor(() => expect(address()).toBe('/app/profile'))
  })

  it('keeps the description on one line, and stops it at 80 characters', async () => {
    answerWith(() => Response.json(SAMPLE_PROFILE))
    openProfile(EDIT)
    const description = await screen.findByRole('textbox', { name: 'Description' })
    await userEvent.clear(description)
    await userEvent.type(description, `Un{enter}deux${'!'.repeat(100)}`)
    expect(description).toHaveValue(`Un deux${'!'.repeat(73)}`)
    expect(screen.getByText('80 sur 80')).toBeInTheDocument()
  })

  it('says on the field that the username is taken', async () => {
    answerWith(refusal(409, 'usernameTaken'))
    const { address } = openProfile(EDIT)
    await userEvent.click(await screen.findByRole('button', { name: 'Enregistrer' }))
    await waitFor(() => expect(screen.getByRole('textbox', { name: 'Pseudo' })).toBeInvalid())
    expect(screen.getByRole('alert')).toHaveTextContent('Trop tard, ce pseudo est déjà pris')
    expect(address()).toBe(EDIT)
  })

  it('says when the server does not answer', async () => {
    answerWith(() => {
      throw new TypeError('offline')
    })
    openProfile(EDIT)
    await userEvent.click(await screen.findByRole('button', { name: 'Enregistrer' }))
    expect(await screen.findByRole('alert')).toHaveTextContent('Le serveur nous ignore')
  })
})
