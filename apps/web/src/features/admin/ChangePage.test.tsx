import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { axe } from 'vitest-axe'
import type { ChangeToCheck } from '@/shared/api/client'
import { refusal } from '@/shared/test/answers'
import { clickButton } from './clickButton'
import { openForReview } from './openForReview'
import { changeWith, memberAdditionsWith } from './testReviews'

const noContent = () => new Response(null, { status: 204 })

function review(change: ChangeToCheck = changeWith(), answers = {}) {
  return openForReview(
    '/app/admin/changes/change-1',
    { changeRequests: [change] },
    {
      'PUT /admin/change-requests/change-1/approval': noContent,
      'PUT /admin/change-requests/change-1/rejection': noContent,
      ...answers,
    },
  )
}

const SEVERAL = changeWith({
  corrections: [
    { field: 'name', value: 'Canular Griotte' },
    { field: 'color', value: 'red' },
    { field: 'alcoholByVolume', value: '5.5' },
  ],
})

const choiceOn = async (name: string) => within(await screen.findByRole('group', { name }))

async function refuseEverything() {
  await clickButton('Tout refuser')
  return within(screen.getByRole('dialog', { name: 'Refuser tous ces changements ?' }))
}

describe('ChangePage', () => {
  afterEach(() => vi.unstubAllGlobals())

  it('shows the beer, who suggests the change, and the two values', async () => {
    const { container } = review()
    expect(await screen.findByRole('heading', { name: 'Changement proposé' })).toBeInTheDocument()
    expect(await screen.findByRole('heading', { name: 'Canular Cerise' })).toBeInTheDocument()
    expect(screen.getByText('Aujourd’hui, par Lucas')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Voir les ajouts de Lucas' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Couleur' })).toBeInTheDocument()
    expect(screen.getByRole('definition', { name: 'Sur sa fiche' })).toHaveTextContent('Blonde')
    expect(screen.getByRole('definition', { name: 'Proposé' })).toHaveTextContent('Rouge')
    expect(await axe(container)).toHaveNoViolations()
  })

  it.each([
    { field: 'name', value: 'Canular Griotte', title: 'Nom', before: 'Canular Cerise' },
    { field: 'brand', value: 'Canular', title: 'Marque', before: 'À préciser' },
    { field: 'variant', value: 'Griotte', title: 'Variante', before: 'À préciser' },
    { field: 'style', value: 'Fruit', title: 'Style', before: 'À préciser', after: 'Fruitée' },
    {
      field: 'alcoholByVolume',
      value: '5.5',
      title: 'Degré',
      before: '4,5\u00a0%',
      after: '5,5\u00a0%',
    },
  ] as const)('writes a change of $field like the beer page', async (change) => {
    const { field, value, title, before } = change
    review(changeWith({ corrections: [{ field, value }] }))
    expect(await screen.findByRole('heading', { name: title })).toBeInTheDocument()
    expect(screen.getByRole('definition', { name: 'Sur sa fiche' }).textContent).toBe(before)
    expect(screen.getByRole('definition', { name: 'Proposé' }).textContent).toBe(
      'after' in change ? change.after : value,
    )
  })

  it('applies the change', async () => {
    const { changes, address } = review()
    await clickButton('Changer la fiche')
    await waitFor(() => expect(address()).toBe('/app/admin/reviews'))
    expect(changes()).toEqual([
      { route: 'PUT /admin/change-requests/change-1/approval', body: { fields: ['color'] } },
    ])
  })

  it('applies every change of a request at once', async () => {
    const { container, changes, address } = review(SEVERAL)
    expect(await screen.findByRole('heading', { name: 'Nom' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Degré' })).toBeInTheDocument()
    expect(await axe(container)).toHaveNoViolations()
    await clickButton('Tout accepter')
    await waitFor(() => expect(address()).toBe('/app/admin/reviews'))
    expect(changes()).toEqual([
      {
        route: 'PUT /admin/change-requests/change-1/approval',
        body: { fields: ['name', 'color', 'alcoholByVolume'] },
      },
    ])
  })

  it('applies only the changes that the admin accepts', async () => {
    const { changes } = review(SEVERAL)
    await userEvent.click((await choiceOn('Couleur')).getByRole('button', { name: 'Refuser' }))
    await clickButton('Accepter 2 sur 3')
    await waitFor(() => expect(changes()).toHaveLength(1))
    expect(changes()[0]?.body).toEqual({ fields: ['name', 'alcoholByVolume'] })
  })

  it('leaves only the refusal when no change is accepted', async () => {
    const { changes, address } = review(SEVERAL)
    await userEvent.click((await choiceOn('Nom')).getByRole('button', { name: 'Refuser' }))
    await userEvent.click((await choiceOn('Couleur')).getByRole('button', { name: 'Refuser' }))
    await userEvent.click((await choiceOn('Degré')).getByRole('button', { name: 'Refuser' }))
    expect(screen.getByRole('button', { name: 'Accepter 0 sur 3' })).toBeDisabled()
    await userEvent.click((await choiceOn('Nom')).getByRole('button', { name: 'Accepter' }))
    expect(screen.getByRole('button', { name: 'Accepter 1 sur 3' })).toBeEnabled()
    const sheet = await refuseEverything()
    await userEvent.click(sheet.getByRole('button', { name: 'Tout refuser' }))
    await waitFor(() => expect(address()).toBe('/app/admin/reviews'))
    expect(changes()).toEqual([
      { route: 'PUT /admin/change-requests/change-1/rejection', body: { strike: null } },
    ])
  })

  it('stays on the page when the approval is refused', async () => {
    const { address } = review(changeWith(), {
      'PUT /admin/change-requests/change-1/approval': refusal(500, 'unexpected'),
    })
    await clickButton('Changer la fiche')
    expect(await screen.findByRole('alert')).toHaveTextContent('Ça n’a pas marché')
    expect(address()).toBe('/app/admin/changes/change-1')
  })

  it('leaves the beer page as it is after a confirmation', async () => {
    const { changes, address } = review()
    await clickButton('Refuser le changement')
    const sheet = within(screen.getByRole('dialog', { name: 'Refuser ce changement ?' }))
    expect(changes()).toEqual([])
    await userEvent.click(sheet.getByRole('button', { name: 'Refuser le changement' }))
    await waitFor(() => expect(address()).toBe('/app/admin/reviews'))
    expect(changes()).toEqual([
      { route: 'PUT /admin/change-requests/change-1/rejection', body: { strike: null } },
    ])
  })

  it('gives a strike only when the admin chooses a reason', async () => {
    const { changes } = review(SEVERAL, {
      'GET /admin/members/Lucas/additions': () =>
        Response.json(memberAdditionsWith({ nextStrike: 'warning' })),
    })
    const sheet = await refuseEverything()
    const strike = sheet.getByLabelText('Blâme')
    expect(strike).toHaveDisplayValue('Aucun')
    expect(
      within(strike)
        .getAllByRole('option')
        .map(({ textContent }) => textContent),
    ).toEqual(['Aucun', 'Fausse info', 'Contenu offensant'])
    await userEvent.selectOptions(strike, 'Fausse info')
    expect(
      await sheet.findByText('C’est son premier blâme, un simple avertissement.'),
    ).toBeInTheDocument()
    await userEvent.click(sheet.getByRole('button', { name: 'Tout refuser' }))
    await waitFor(() =>
      expect(changes()).toEqual([
        {
          route: 'PUT /admin/change-requests/change-1/rejection',
          body: { strike: 'falseInformation' },
        },
      ]),
    )
  })

  it('offers no strike for a deleted account', async () => {
    review(changeWith({ member: null }))
    await clickButton('Refuser le changement')
    expect(screen.queryByLabelText('Blâme')).not.toBeInTheDocument()
  })

  it('says when the change is already handled', async () => {
    review(changeWith({ id: 'another' }))
    expect(await screen.findByRole('heading', { name: 'C’est déjà traité' })).toBeInTheDocument()
  })
})
