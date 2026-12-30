import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { axe } from 'vitest-axe'
import { drawQrCode } from '@/shared/components/QrCode/qrDrawing'
import { SAMPLE_PROFILE, stubApi } from '@/shared/test/answers'
import { removeScreenLock, stubScreenLock } from '@/shared/test/screen'
import { removeVibrator, stubVibrator } from '@/shared/test/vibrator'
import { openProfile } from './testProfile'

const LINK = `${window.location.origin}/%C3%89lo_die`
const INVITATION = `${LINK}?invitation=secret+code`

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
    removeScreenLock()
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
    expect(await sheet.findByText(/Appuie longtemps dessus/)).toBeInTheDocument()
  })

  it('offers the sharing of the phone, and only there', async () => {
    const share = vi.fn<Navigator['share']>().mockResolvedValue()
    offerSharing(share)
    const { sheet, user } = await openSheet()
    await user.click(sheet.getByRole('button', { name: 'Partager' }))
    expect(share).toHaveBeenCalledWith({ title: "Décaps'", url: LINK })
  })

  it('shows my link as a QR code', async () => {
    const { sheet } = await openSheet()
    expect(sheet.getByRole('img', { name: 'QR code de ton profil' }).innerHTML).toContain(
      drawQrCode(LINK).modules,
    )
  })

  it('keeps the screen on while the code is shown, and no longer', async () => {
    const { request, locks } = stubScreenLock()
    const { sheet, user } = await openSheet()
    expect(request).toHaveBeenCalledOnce()
    await user.click(sheet.getByRole('button', { name: 'Inviter un ami' }))
    expect(request).toHaveBeenCalledOnce()
    await user.click(sheet.getByRole('button', { name: 'Fermer' }))
    await waitFor(() => expect(locks[0]?.release).toHaveBeenCalledOnce())
  })

  it('shows a QR code that also lets a friend sign up', async () => {
    const { container, sheet, user } = await openSheet()
    await user.click(sheet.getByRole('button', { name: 'Inviter un ami' }))
    const code = await sheet.findByRole('img', { name: 'QR code de ton invitation' })
    expect(code.innerHTML).toContain(drawQrCode(INVITATION).modules)
    expect(sheet.getByRole('heading', { name: 'Ton invitation' })).toBeInTheDocument()
    expect(sheet.queryByRole('img', { name: 'QR code de ton profil' })).not.toBeInTheDocument()
    expect(await axe(container)).toHaveNoViolations()
    await user.click(sheet.getByRole('button', { name: 'Mon profil' }))
    expect(sheet.getByRole('img', { name: 'QR code de ton profil' })).toBeInTheDocument()
  })

  it('copies a link that also lets a friend sign up', async () => {
    const { sheet, user, writeText } = await openSheet()
    await user.click(sheet.getByRole('button', { name: 'Inviter un ami' }))
    await user.click(await sheet.findByRole('button', { name: 'Copier le lien' }))
    expect(await sheet.findByText('Lien d’invitation copié')).toBeInTheDocument()
    expect(writeText).toHaveBeenCalledWith(INVITATION)
  })

  it('shares the invitation when the phone can', async () => {
    const share = vi.fn<Navigator['share']>().mockResolvedValue()
    offerSharing(share)
    const { sheet, user, writeText } = await openSheet()
    await user.click(sheet.getByRole('button', { name: 'Inviter un ami' }))
    await user.click(await sheet.findByRole('button', { name: 'Partager' }))
    await waitFor(() => expect(share).toHaveBeenCalledWith({ title: "Décaps'", url: INVITATION }))
    expect(writeText).not.toHaveBeenCalled()
  })

  it('asks for the invitation only once the sharing opens', async () => {
    const requests = stubApi({
      'GET /me': () => Response.json({ ...SAMPLE_PROFILE, username: 'Élo_die' }),
      'GET /me/invitation': () => Response.json({ code: 'secret code' }),
      'GET /me/collection': () => new Response(null, { status: 500 }),
    })
    const invitations = () => requests.filter(({ route }) => route === 'GET /me/invitation')
    const user = userEvent.setup()
    openProfile()
    const share = await screen.findByRole('button', { name: 'Partager mon profil' })
    expect(invitations()).toHaveLength(0)
    await user.click(share)
    await waitFor(() => expect(invitations()).toHaveLength(1))
  })

  it('waits for the invitation without sharing another link', async () => {
    offerSharing(vi.fn<Navigator['share']>())
    stubApi({
      'GET /me': () => Response.json({ ...SAMPLE_PROFILE, username: 'Élo_die' }),
      'GET /me/invitation': async () => new Promise<Response>(() => undefined),
      'GET /me/collection': () => new Response(null, { status: 500 }),
    })
    const { sheet, user } = await openSheet()
    await user.click(sheet.getByRole('button', { name: 'Inviter un ami' }))
    expect(sheet.getByRole('status', { name: 'Chargement' })).toBeInTheDocument()
    expect(sheet.queryByRole('img')).not.toBeInTheDocument()
    expect(sheet.queryByRole('button', { name: 'Copier le lien' })).not.toBeInTheDocument()
    expect(sheet.queryByRole('button', { name: 'Partager' })).not.toBeInTheDocument()
  })

  it('says when the invitation does not come, only to who wants it', async () => {
    stubApi({
      'GET /me': () => Response.json({ ...SAMPLE_PROFILE, username: 'Élo_die' }),
      'GET /me/invitation': () => new Response(null, { status: 500 }),
      'GET /me/collection': () => new Response(null, { status: 500 }),
    })
    const { sheet, user } = await openSheet()
    expect(sheet.queryByRole('alert')).not.toBeInTheDocument()
    await user.click(sheet.getByRole('button', { name: 'Inviter un ami' }))
    expect(await sheet.findByRole('alert')).toBeInTheDocument()
    await user.click(sheet.getByRole('button', { name: 'Réessayer' }))
    expect(await sheet.findByRole('alert')).toBeInTheDocument()
  })

  it('opens on my profile again after an invitation', async () => {
    const { sheet, user } = await openSheet()
    await user.click(sheet.getByRole('button', { name: 'Inviter un ami' }))
    await user.click(sheet.getByRole('button', { name: 'Fermer' }))
    await user.click(await screen.findByRole('button', { name: 'Partager mon profil' }))
    expect(screen.getByRole('dialog', { name: 'Ton lien de profil' })).toBeInTheDocument()
  })

  it('goes back to the profile', async () => {
    const { sheet, user } = await openSheet()
    expect(sheet.queryByRole('button', { name: 'Partager' })).not.toBeInTheDocument()
    await user.click(sheet.getByRole('button', { name: 'Retour au profil' }))
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })
})
