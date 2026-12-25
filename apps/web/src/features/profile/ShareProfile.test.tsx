import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { axe } from 'vitest-axe'
import { SAMPLE_PROFILE, stubApi } from '@/shared/test/answers'
import { removeVibrator, stubVibrator } from '@/shared/test/vibrator'
import { openProfile } from './testProfile'

const LINK = `${window.location.origin}/%C3%89lo_die`

function offerSharing(share: Navigator['share'] | undefined) {
  Object.defineProperty(navigator, 'share', { value: share, configurable: true })
}

async function openSheet() {
  const user = userEvent.setup()
  const writeText = vi.spyOn(navigator.clipboard, 'writeText').mockResolvedValue()
  const { container } = openProfile()
  await user.click(await screen.findByRole('button', { name: 'Partager mon profil' }))
  const sheet = within(screen.getByRole('dialog', { name: 'Ton lien de profil' }))
  return { container, sheet, user, writeText }
}

describe('ShareProfile', () => {
  beforeEach(() => {
    stubApi({
      'GET /me': () => Response.json({ ...SAMPLE_PROFILE, username: 'Élo_die' }),
      'GET /me/invitation': () => Response.json({ code: 'secret code' }),
      'GET /me/collection': () => new Response(null, { status: 500 }),
    })
  })

  afterEach(() => {
    vi.unstubAllGlobals()
    removeVibrator()
    vi.restoreAllMocks()
    offerSharing(undefined)
  })

  it('shows my link and copies it', async () => {
    const { container, sheet, user, writeText } = await openSheet()
    expect(sheet.getByText(`${window.location.host}/Élo_die`)).toBeInTheDocument()
    expect(await axe(container)).toHaveNoViolations()
    const vibrator = stubVibrator()
    await user.click(sheet.getByRole('button', { name: 'Copier le lien' }))
    expect(await sheet.findByText('Lien copié')).toBeInTheDocument()
    expect(vibrator).toHaveBeenCalledOnce()
    expect(writeText).toHaveBeenCalledWith(LINK)
  })

  it('says what to do when the phone does not copy', async () => {
    const { sheet, user, writeText } = await openSheet()
    writeText.mockRejectedValue(new Error('refused'))
    await user.click(sheet.getByRole('button', { name: 'Copier le lien' }))
    expect(await sheet.findByText(/Appuie longtemps sur le lien/)).toBeInTheDocument()
  })

  it('offers the sharing of the phone, and only there', async () => {
    const share = vi.fn<Navigator['share']>().mockResolvedValue()
    offerSharing(share)
    const { sheet, user } = await openSheet()
    await user.click(sheet.getByRole('button', { name: 'Partager' }))
    expect(share).toHaveBeenCalledWith({ title: "Décaps'", url: LINK })
  })

  it('copies a link that also lets a friend sign up', async () => {
    const { sheet, user, writeText } = await openSheet()
    await sheet.findByRole('button', { name: 'Inviter un ami', busy: false })
    await user.click(sheet.getByRole('button', { name: 'Inviter un ami' }))
    expect(await sheet.findByText('Lien d’invitation copié')).toBeInTheDocument()
    expect(writeText).toHaveBeenCalledWith(`${LINK}?invitation=secret+code`)
  })

  it('shares the invitation when the phone can', async () => {
    const share = vi.fn<Navigator['share']>().mockResolvedValue()
    offerSharing(share)
    const { sheet, user, writeText } = await openSheet()
    await sheet.findByRole('button', { name: 'Inviter un ami', busy: false })
    await user.click(sheet.getByRole('button', { name: 'Inviter un ami' }))
    await waitFor(() =>
      expect(share).toHaveBeenCalledWith({
        title: "Décaps'",
        url: `${LINK}?invitation=secret+code`,
      }),
    )
    expect(writeText).not.toHaveBeenCalled()
  })

  it('says when the invitation does not come', async () => {
    stubApi({
      'GET /me': () => Response.json({ ...SAMPLE_PROFILE, username: 'Élo_die' }),
      'GET /me/invitation': () => new Response(null, { status: 500 }),
      'GET /me/collection': () => new Response(null, { status: 500 }),
    })
    const { sheet, user } = await openSheet()
    expect(await sheet.findByRole('alert')).toBeInTheDocument()
    await user.click(sheet.getByRole('button', { name: 'Réessayer' }))
    expect(await sheet.findByRole('alert')).toBeInTheDocument()
  })

  it('goes back to the profile', async () => {
    const { sheet, user } = await openSheet()
    expect(sheet.queryByRole('button', { name: 'Partager' })).not.toBeInTheDocument()
    await user.click(sheet.getByRole('button', { name: 'Retour au profil' }))
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })
})
