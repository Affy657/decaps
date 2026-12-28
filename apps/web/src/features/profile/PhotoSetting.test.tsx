import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { axe } from 'vitest-axe'
import { heldAnswer, refusal, SAMPLE_PROFILE, stubApi } from '@/shared/test/answers'
import { openProfile } from './testProfile'

const SENDING = 'Chargement'
const PHOTO = '/api/profile-photos/one'
const picture = new File(['picture'], 'me.png', { type: 'image/png' })

const small = new Blob(['small'], { type: 'image/jpeg' })

type Answers = Parameters<typeof stubApi>[0]

async function openSheet(photo: string | null, answers: Answers) {
  stubApi({
    'GET /me': () => Response.json({ ...SAMPLE_PROFILE, photo }),
    ...answers,
  })
  const { container } = openProfile('/app/profile/edit')
  await userEvent.click(await screen.findByRole('button', { name: 'Changer la photo' }))
  const sheet = screen.getByRole('dialog', { name: 'Photo de profil' })
  return { container, sheet }
}

const shownPhoto = (container: HTMLElement) =>
  container.querySelector('image')?.getAttribute('href') ?? null

describe('PhotoSetting', () => {
  beforeEach(() => {
    vi.stubGlobal(
      'createImageBitmap',
      vi.fn().mockResolvedValue({ width: 900, height: 900, close: vi.fn() }),
    )
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue({
      fillRect: vi.fn(),
      drawImage: vi.fn(),
    } as never)
    HTMLCanvasElement.prototype.toBlob = (callback) => callback(small)
  })

  afterEach(() => {
    vi.unstubAllGlobals()
    vi.restoreAllMocks()
  })

  it.each(['Prendre une photo', 'Choisir dans ma galerie'])(
    'sends a small photo from « %s » and shows it',
    async (source) => {
      const append = vi.spyOn(FormData.prototype, 'append')
      const { container, sheet } = await openSheet(null, {
        'PUT /me/photo': () => Response.json({ ...SAMPLE_PROFILE, photo: PHOTO }),
      })
      expect(within(sheet).queryByText('Retirer la photo')).not.toBeInTheDocument()
      expect(await axe(container)).toHaveNoViolations()
      await userEvent.upload(within(sheet).getByLabelText(source), picture)
      await waitFor(() => expect(shownPhoto(container)).toBe(PHOTO))
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
      expect(append).toHaveBeenCalledExactlyOnceWith('photo', small)
    },
  )

  it('opens the camera of the front for a new photo only', async () => {
    const { sheet } = await openSheet(null, {})
    expect(within(sheet).getByLabelText('Prendre une photo')).toHaveAttribute('capture', 'user')
    expect(within(sheet).getByLabelText('Choisir dans ma galerie')).not.toHaveAttribute('capture')
  })

  it('takes the photo off, and shows the badge again', async () => {
    const { container, sheet } = await openSheet(PHOTO, {
      'DELETE /me/photo': () => new Response(null, { status: 204 }),
    })
    expect(shownPhoto(container)).toBe(PHOTO)
    await userEvent.click(within(sheet).getByRole('button', { name: 'Retirer la photo' }))
    await waitFor(() => expect(shownPhoto(container)).toBeNull())
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })

  it('keeps the sheet open while the photo leaves', async () => {
    const { promise, release } = heldAnswer()
    const { sheet } = await openSheet(null, { 'PUT /me/photo': () => promise })
    await userEvent.upload(within(sheet).getByLabelText('Prendre une photo'), picture)
    expect(await within(sheet).findByRole('status', { name: SENDING })).toBeInTheDocument()
    expect(within(sheet).getByLabelText('Choisir dans ma galerie')).toBeDisabled()
    release(Response.json({ ...SAMPLE_PROFILE, photo: PHOTO }))
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
  })

  it.each([
    [
      'the server refuses',
      refusal(400, 'invalidPhoto'),
      'On ne peut pas utiliser cette photo. Essaie avec une autre.',
    ],
    [
      'the server is down',
      () => Promise.reject(new TypeError('down')),
      'Le serveur ne répond pas. Vérifie ta connexion, puis réessaie.',
    ],
  ])('explains a photo that %s', async (_, answer, message) => {
    const { sheet } = await openSheet(null, { 'PUT /me/photo': answer })
    await userEvent.upload(within(sheet).getByLabelText('Prendre une photo'), picture)
    expect(await within(sheet).findByRole('alert')).toHaveTextContent(message)
  })

  it('explains a file that the browser cannot open', async () => {
    vi.stubGlobal('createImageBitmap', vi.fn().mockRejectedValue(new Error('unknown format')))
    const { sheet } = await openSheet(null, {})
    await userEvent.upload(within(sheet).getByLabelText('Choisir dans ma galerie'), picture)
    expect(await within(sheet).findByRole('alert')).toHaveTextContent(
      'On ne peut pas utiliser cette photo',
    )
  })
})
