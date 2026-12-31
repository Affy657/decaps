import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { axe } from 'vitest-axe'
import { redraw } from '@/features/identify/shrinkPhoto'
import type { ExtraToCheck } from '@/shared/api/client'
import { refusal } from '@/shared/test/answers'
import { clickButton } from './clickButton'
import { openForReview } from './openForReview'
import { extraAdditionWith } from './testReviews'

vi.mock('@/features/identify/shrinkPhoto')

const ADDRESS = '/app/admin/extras/extra-addition-1'
const APPROVAL = 'PUT /admin/extra-additions/extra-addition-1/approval'
const REJECTION = 'PUT /admin/extra-additions/extra-addition-1/rejection'
const PHOTO = 'PUT /admin/extras/Turbo%20Mouette/photo'
const noContent = () => new Response(null, { status: 204 })

function review(addition: ExtraToCheck = extraAdditionWith(), answers = {}) {
  return openForReview(
    ADDRESS,
    { extras: [addition] },
    { [APPROVAL]: noContent, [REJECTION]: noContent, [PHOTO]: noContent, ...answers },
  )
}

const nameField = () => screen.findByLabelText('Nom de la canette')

describe('ExtraReviewPage', () => {
  afterEach(() => vi.unstubAllGlobals())

  it('shows the photo, the member and the barcode', async () => {
    const { container } = review()
    expect(await screen.findByRole('heading', { name: 'Vérifier la canette' })).toBeInTheDocument()
    expect(await screen.findByText('Aujourd’hui, par Lucas')).toBeInTheDocument()
    expect(screen.getByText('Code 2 000000 000909')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Agrandir la photo' })).toBeInTheDocument()
    expect(await axe(container)).toHaveNoViolations()
  })

  it('shows the name that the member read, when we wrote the can ahead', async () => {
    review(extraAdditionWith({ typedName: 'Turbo Mouette jaune' }))
    expect(
      await screen.findByText('Nom lu sur la canette : Turbo Mouette jaune'),
    ).toBeInTheDocument()
  })

  it('approves the can with its corrected name and format', async () => {
    const { changes, address } = review()
    await userEvent.clear(await nameField())
    await userEvent.type(await nameField(), ' Turbo Mouette Citron ')
    await userEvent.selectOptions(screen.getByLabelText('Format'), 'Canette 50 cl')
    await clickButton('Valider la canette')
    await waitFor(() => expect(address()).toBe('/app/admin/reviews'))
    expect(changes()).toEqual([
      { route: APPROVAL, body: { name: 'Turbo Mouette Citron', format: 'can50' } },
    ])
  })

  it('wants a name before it approves', async () => {
    const { changes } = review()
    await userEvent.clear(await nameField())
    await clickButton('Valider la canette')
    expect(await nameField()).toBeInvalid()
    expect(changes()).toEqual([])
  })

  it('stays on the page when the approval is refused', async () => {
    const { address } = review(extraAdditionWith(), { [APPROVAL]: refusal(500, 'unexpected') })
    await clickButton('Valider la canette')
    expect(await screen.findByRole('alert')).toHaveTextContent('Ça n’a pas marché')
    expect(address()).toBe(ADDRESS)
  })

  it('refuses the can, with a strike when the member made it up', async () => {
    const { changes, address } = review()
    await clickButton('Refuser la canette')
    const sheet = within(screen.getByRole('dialog', { name: 'Refuser cette canette ?' }))
    await userEvent.selectOptions(sheet.getByLabelText('Blâme'), 'Photo hors sujet')
    await userEvent.click(sheet.getByRole('button', { name: 'Refuser la canette' }))
    await waitFor(() => expect(address()).toBe('/app/admin/reviews'))
    expect(changes()).toEqual([{ route: REJECTION, body: { strike: 'offTopicPhoto' } }])
  })

  it('gives the can a photo of the catalog, and stays on the page', async () => {
    vi.mocked(redraw).mockResolvedValue(new Blob(['photo'], { type: 'image/webp' }))
    const { changes, address } = review()
    await userEvent.upload(
      await screen.findByLabelText('Ajouter la photo : Canette fine 25 cl'),
      new File(['photo'], 'can.webp', { type: 'image/webp' }),
    )
    await waitFor(() => expect(changes().map(({ route }) => route)).toEqual([PHOTO]))
    expect(address()).toBe(ADDRESS)
  })

  it('says when the can is already handled', async () => {
    review(extraAdditionWith({ id: 'another' }))
    expect(await screen.findByRole('heading', { name: 'C’est déjà traité' })).toBeInTheDocument()
  })
})
