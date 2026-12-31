import { act, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { axe } from 'vitest-axe'
import type { AdditionToCheck } from '@/shared/api/client'
import { refusal, SAMPLE_PROFILE } from '@/shared/test/answers'
import { clickButton } from './clickButton'
import { openForReview } from './openForReview'
import { addedBeerWith, additionWith, memberAdditionsWith, reviewsWith } from './testReviews'

const noContent = () => new Response(null, { status: 204 })

const ANSWERS = {
  'PUT /admin/beers/canular-cerise': noContent,
  'PUT /admin/codes/02000000000909': noContent,
  'PUT /admin/additions/addition-1/approval': noContent,
  'PUT /admin/additions/addition-1/rejection': noContent,
}

function review(addition: AdditionToCheck = additionWith(), answers = {}) {
  return openForReview(
    '/app/admin/reviews/addition-1',
    { additions: [addition] },
    { ...ANSWERS, ...answers },
  )
}

const COMPLETE = addedBeerWith({
  brand: 'Canular',
  variant: 'Cerise',
  style: 'fruit',
  color: 'red',
  alcoholByVolume: 5,
})

const PHOTO = { small: '/small.webp', large: '/large.webp' }

const CORRECTION = {
  route: 'PUT /admin/beers/canular-cerise',
  body: {
    name: 'Canular Cerise',
    brand: 'Canular',
    variant: 'Cerise',
    style: 'fruit',
    color: 'red',
    alcoholByVolume: 5,
  },
}

const APPROVAL = { route: 'PUT /admin/additions/addition-1/approval', body: null }

const KNOWN = {
  id: 'canular-griotte',
  name: 'Canular Griotte',
  color: 'red',
  alcoholByVolume: 5.5,
  alcoholFree: false,
  catalogPhoto: null,
} as const

const variant = () => screen.findByLabelText('Version')

describe('ReviewPage', () => {
  afterEach(() => vi.unstubAllGlobals())

  it('enlarges the photo of the member, to read the label', async () => {
    const { container } = review()
    await clickButton('Agrandir la photo')
    const sheet = within(screen.getByRole('dialog', { name: 'Canular Cerise' }))
    expect(sheet.getByRole('img', { name: 'Photo envoyée' })).toHaveAttribute(
      'src',
      '/api/admin/additions/addition-1/photo',
    )
    expect(await axe(container)).toHaveNoViolations()
    await userEvent.click(sheet.getByRole('button', { name: 'Fermer' }))
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })

  it('enlarges the photo of the back, to read the barcode', async () => {
    const backPhoto = '/api/admin/additions/addition-1/back-photo'
    const { container } = review(additionWith({ backPhoto }))
    await clickButton('Agrandir la photo du dos')
    const sheet = within(screen.getByRole('dialog', { name: 'Canular Cerise' }))
    expect(sheet.getByRole('img', { name: 'Photo du dos' })).toHaveAttribute('src', backPhoto)
    expect(await axe(container)).toHaveNoViolations()
  })

  it('shows one photo when the member skipped the back', async () => {
    review()
    expect(await screen.findByRole('button', { name: 'Agrandir la photo' })).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Agrandir la photo du dos' })).toBeNull()
  })

  it('shows who added the beer, and its barcode', async () => {
    const { container } = review()
    expect(await screen.findByRole('heading', { name: 'Corriger la fiche' })).toBeInTheDocument()
    expect(await screen.findByText('Aujourd’hui, par Lucas')).toBeInTheDocument()
    expect(screen.getByText('Code 2 000000 000909')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Voir les ajouts de Lucas' })).toHaveAttribute(
      'href',
      '/app/admin/members/Lucas',
    )
    expect(await axe(container)).toHaveNoViolations()
  })

  it('has no member to show once the account is deleted', async () => {
    review(additionWith({ member: null }))
    expect(await screen.findByText('Aujourd’hui, compte supprimé')).toBeInTheDocument()
    expect(screen.queryByRole('link', { name: /Voir les ajouts/ })).not.toBeInTheDocument()
  })

  it('says what the beer page needs, corrects it, then approves it', async () => {
    const { changes, address } = review()
    await clickButton('Valider la fiche')
    expect(screen.getByRole('alert')).toHaveTextContent('Il faut une marque')
    expect(changes()).toEqual([])
    await userEvent.selectOptions(screen.getByLabelText('Style'), 'Fruitée')
    await userEvent.type(screen.getByLabelText('Degré'), '5,0')
    await userEvent.click(screen.getByRole('radio', { name: 'Rouge' }))
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
    await clickButton('Valider la fiche')
    await waitFor(() => expect(address()).toBe('/app/admin/reviews'))
    expect(changes()).toEqual([CORRECTION, APPROVAL])
  })

  it('corrects the format when it was wrong', async () => {
    const { changes, address } = review(additionWith({ beer: COMPLETE }))
    await userEvent.selectOptions(await screen.findByLabelText('Format'), 'Canette 50 cl')
    await clickButton('Valider la fiche')
    await waitFor(() => expect(address()).toBe('/app/admin/reviews'))
    expect(changes()).toEqual([
      CORRECTION,
      {
        route: 'PUT /admin/codes/02000000000909',
        body: { beer: 'canular-cerise', isPack: false, format: 'can50', volumeCentiliters: 50 },
      },
      APPROVAL,
    ])
  })

  it('approves a photo without touching the beer page', async () => {
    const { changes, address } = review(additionWith({ kind: 'photo', beer: COMPLETE }))
    expect(await screen.findByRole('heading', { name: 'Vérifier la photo' })).toBeInTheDocument()
    expect(screen.queryByLabelText('Format')).not.toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Photo et codes-barres' })).toHaveAttribute(
      'href',
      '/app/admin/beers/canular-cerise',
    )
    expect(screen.queryByRole('link', { name: /Fusionner/ })).not.toBeInTheDocument()
    await clickButton('Valider la photo')
    await waitFor(() => expect(address()).toBe('/app/admin/reviews'))
    expect(changes()).toEqual([APPROVAL])
  })

  it('shows the photo that a better one would replace', async () => {
    const beer = { ...COMPLETE, catalogPhoto: PHOTO }
    const { container } = review(additionWith({ kind: 'photo', beer }))
    const current = await screen.findByRole('figure', { name: 'Photo actuelle' })
    expect(current.querySelector('image')).toHaveAttribute('href', PHOTO.small)
    expect(await axe(container)).toHaveNoViolations()
  })

  it('has no current photo to show when the beer has none', async () => {
    review(additionWith({ kind: 'photo', beer: COMPLETE }))
    await screen.findByRole('heading', { name: 'Vérifier la photo' })
    expect(screen.queryByRole('figure')).not.toBeInTheDocument()
  })

  it('refuses a photo, with a strike when it shows something else', async () => {
    const { changes, address } = review(additionWith({ kind: 'photo' }))
    await clickButton('Refuser la photo')
    const sheet = within(screen.getByRole('dialog', { name: 'Refuser cette photo ?' }))
    expect(sheet.queryByText('Faux ajout')).not.toBeInTheDocument()
    await userEvent.click(sheet.getByRole('button', { name: 'Refuser la photo' }))
    await waitFor(() => expect(address()).toBe('/app/admin/reviews'))
    expect(changes()).toEqual([
      { route: 'PUT /admin/additions/addition-1/rejection', body: { strike: null } },
    ])
  })

  it('stays on the page when the approval is refused', async () => {
    const { address } = review(additionWith({ beer: COMPLETE }), {
      'PUT /admin/additions/addition-1/approval': refusal(500, 'unexpected'),
    })
    await clickButton('Valider la fiche')
    expect(await screen.findByRole('alert')).toHaveTextContent('Ça n’a pas marché')
    expect(address()).toBe('/app/admin/reviews/addition-1')
  })

  it('deletes the beer page after a confirmation', async () => {
    const { changes, address } = review()
    await clickButton('Supprimer la fiche')
    const sheet = within(screen.getByRole('dialog', { name: 'Supprimer cette fiche ?' }))
    expect(changes()).toEqual([])
    await userEvent.click(sheet.getByRole('button', { name: 'Supprimer la fiche' }))
    await waitFor(() => expect(address()).toBe('/app/admin/reviews'))
    expect(changes()).toEqual([
      { route: 'PUT /admin/additions/addition-1/rejection', body: { strike: null } },
    ])
  })

  it('keeps the beer page when the answer is no', async () => {
    const { changes } = review()
    await clickButton('Supprimer la fiche')
    await clickButton('Garder la fiche')
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(changes()).toEqual([])
  })

  it('gives a strike with the refusal, and says what it does', async () => {
    const { changes, address } = review(additionWith(), {
      'GET /admin/members/Lucas/additions': () =>
        Response.json(memberAdditionsWith({ nextStrike: 'additionsBlocked' })),
    })
    await clickButton('Supprimer la fiche')
    const sheet = within(screen.getByRole('dialog', { name: 'Supprimer cette fiche ?' }))
    const strike = sheet.getByLabelText('Blâme')
    expect(
      within(strike)
        .getAllByRole('option')
        .map(({ textContent }) => textContent),
    ).toEqual(['Aucun', 'Faux ajout', 'Photo hors sujet', 'Contenu offensant'])
    await userEvent.selectOptions(strike, 'Faux ajout')
    expect(
      await sheet.findByText('Ses ajouts seront aussi bloqués pendant 30 jours.'),
    ).toBeInTheDocument()
    await userEvent.click(sheet.getByRole('button', { name: 'Supprimer la fiche' }))
    await waitFor(() => expect(address()).toBe('/app/admin/reviews'))
    expect(changes()).toEqual([
      { route: 'PUT /admin/additions/addition-1/rejection', body: { strike: 'fakeBeer' } },
    ])
  })

  it.each([
    { who: 'a deleted account', member: null },
    { who: 'the admin', member: 'Adrien' },
  ])('offers no strike for $who', async ({ member }) => {
    review(additionWith({ member }), { 'GET /me': () => Response.json(SAMPLE_PROFILE) })
    await clickButton('Supprimer la fiche')
    await waitFor(() => expect(screen.queryByLabelText('Blâme')).not.toBeInTheDocument())
  })

  it('leads to the photo and the barcodes of the beer', async () => {
    review()
    expect(await screen.findByRole('link', { name: 'Photo et codes-barres' })).toHaveAttribute(
      'href',
      '/app/admin/beers/canular-cerise',
    )
  })

  it('keeps what I typed during a detour, until the beer changes', async () => {
    let addition = additionWith({ beer: COMPLETE })
    const { router } = review(addition, {
      'GET /admin/reviews': () => Response.json(reviewsWith({ additions: [addition] })),
      'GET /admin/beers': () => Response.json([]),
      'GET /admin/members/Lucas/additions': () => Response.json(memberAdditionsWith()),
    })
    const detour = async () => {
      await act(() => router.navigate('/app/admin/members/Lucas'))
      await act(() => router.navigate(-1))
    }
    await userEvent.type(await variant(), ' Rouge')
    await detour()
    expect(await variant()).toHaveValue('Cerise Rouge')
    addition = { ...addition, beer: { ...COMPLETE, format: 'can50', catalogPhoto: PHOTO } }
    await detour()
    await waitFor(() => expect(screen.getByLabelText('Format')).toHaveDisplayValue('Canette 50 cl'))
    expect(await variant()).toHaveValue('Cerise Rouge')
    addition = { ...addition, beer: { ...COMPLETE, variant: 'Griotte' } }
    await detour()
    await waitFor(async () => expect(await variant()).toHaveValue('Griotte'))
  })

  it('leads to the merge with another beer page', async () => {
    review()
    expect(await screen.findByRole('link', { name: 'Fusionner avec une autre' })).toHaveAttribute(
      'href',
      '/app/admin/merge?beer=canular-cerise&name=Canular+Cerise',
    )
  })

  it('shows the beers that look like the new one, to merge them at once', async () => {
    const { container } = review(additionWith({ lookAlikes: [KNOWN] }))
    const list = within(await screen.findByRole('list', { name: 'Déjà au catalogue ?' }))
    expect(list.getByText('Rouge, 5,5 %')).toBeInTheDocument()
    expect(list.getByRole('link', { name: /^Canular Griotte/ })).toHaveAttribute(
      'href',
      '/app/admin/beers/canular-griotte',
    )
    expect(list.getByRole('link', { name: 'Fusionner avec Canular Griotte' })).toHaveAttribute(
      'href',
      '/app/admin/merge?beer=canular-cerise&name=Canular+Cerise&other=canular-griotte&otherName=Canular+Griotte&start=lookAlike',
    )
    expect(await axe(container)).toHaveNoViolations()
  })

  it('asks nothing about the catalog when no beer looks like the new one', async () => {
    review()
    expect(await screen.findByRole('heading', { name: 'Canular Cerise' })).toBeInTheDocument()
    expect(screen.queryByText('Déjà au catalogue ?')).not.toBeInTheDocument()
    expect(screen.queryByText(/^Même fin/)).not.toBeInTheDocument()
    expect(screen.queryByText(/^Brasserie ou pays/)).not.toBeInTheDocument()
  })

  it.each([
    { beer: KNOWN, shown: 'Même fin que le code 2 000080 000042, de Canular Griotte' },
    {
      beer: { ...KNOWN, name: 'Éclipse' },
      shown: 'Même fin que le code 2 000080 000042, d’Éclipse',
    },
    { beer: null, shown: 'Même fin que le code 2 000080 000042' },
  ])('says that the code ends like a known one: $shown', async ({ beer, shown }) => {
    review(additionWith({ similarCode: { gtin: '02000080000042', beer } }))
    expect(await screen.findByText(shown)).toBeInTheDocument()
  })

  it('shows what the member read about the origin', async () => {
    review(additionWith({ origin: 'Brasserie du Canular, Lille' }))
    expect(
      await screen.findByText('Brasserie ou pays : Brasserie du Canular, Lille'),
    ).toBeInTheDocument()
  })

  it('shows the name that the member read, when we wrote the beer ahead', async () => {
    review(additionWith({ kind: 'photo', beer: COMPLETE, typedName: 'Canular Mirabelle' }))
    expect(await screen.findByText('Nom lu sur la bière : Canular Mirabelle')).toBeInTheDocument()
  })

  it('shows what the beer is beside a new code, to compare it with the photo', async () => {
    review(
      additionWith({
        kind: 'newCode',
        beer: { ...COMPLETE, color: 'blonde', alcoholByVolume: 5.5 },
      }),
    )
    expect(await screen.findByText(/^Blonde, .*5,5\s%$/)).toBeInTheDocument()
  })

  it('leads to the barcodes of the beer when only the code is new', async () => {
    review(additionWith({ kind: 'newCode', beer: COMPLETE }))
    expect(await screen.findByRole('link', { name: 'Photo et codes-barres' })).toHaveAttribute(
      'href',
      '/app/admin/beers/canular-cerise',
    )
  })

  it('checks a new barcode without touching the beer page', async () => {
    const { changes, address } = review(additionWith({ kind: 'newCode', beer: COMPLETE }))
    expect(await screen.findByRole('heading', { name: 'Vérifier le code' })).toBeInTheDocument()
    expect(await screen.findByRole('heading', { name: 'Canular Cerise' })).toBeInTheDocument()
    expect(screen.queryByLabelText('Marque')).not.toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Refuser le code-barres' })).toBeInTheDocument()
    await clickButton('Valider le code-barres')
    await waitFor(() => expect(address()).toBe('/app/admin/reviews'))
    expect(changes()).toEqual([APPROVAL])
  })

  it('says when the addition is already handled', async () => {
    review(additionWith({ id: 'another' }))
    expect(await screen.findByRole('heading', { name: 'C’est déjà traité' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Voir la liste' })).toHaveAttribute(
      'href',
      '/app/admin/reviews',
    )
  })
})
