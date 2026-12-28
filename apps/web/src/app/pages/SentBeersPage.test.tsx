import { render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { axe } from 'vitest-axe'
import { collectionOf, ownedBeer } from '@/features/collection/testBeers'
import type { OwnAddition } from '@/shared/api/client'
import { stubApi } from '@/shared/test/answers'
import { withApp } from '@/shared/test/withApp'
import { SentBeersPage } from './SentBeersPage'

const POSTICHE: OwnAddition = {
  id: 'first',
  beerId: 'postiche',
  beerName: 'Postiche',
  kind: 'newBeer',
  status: 'approved',
  addedAt: '2026-12-01T12:00:00Z',
}

function open(...additions: OwnAddition[]) {
  stubApi({
    'GET /me/additions': () => Response.json(additions),
    'GET /me/collection': () =>
      Response.json(collectionOf(ownedBeer({ id: 'postiche', name: 'Postiche' }))),
  })
  return render(
    withApp(
      <MemoryRouter>
        <SentBeersPage />
      </MemoryRouter>,
    ),
  )
}

describe('SentBeersPage', () => {
  afterEach(() => vi.unstubAllGlobals())

  it('tells what became of each beer that I sent', async () => {
    const { container } = open(
      { ...POSTICHE, id: 'photo', kind: 'photo' },
      { ...POSTICHE, id: 'waiting', status: 'toCheck', kind: 'newCode' },
      POSTICHE,
      { ...POSTICHE, id: 'refused', beerId: null, beerName: null, status: 'rejected' },
    )
    const list = await screen.findByRole('list', { name: 'Bières ajoutées' })
    const rows = within(list).getAllByRole('listitem')
    expect(rows[0]).toHaveTextContent(/Postiche.*Acceptée.*photo/)
    expect(rows[1]).toHaveTextContent(/En vérification.*nouveau code/)
    expect(rows[2]).toHaveTextContent(/Postiche.*Acceptée.*nouvelle bière/)
    expect(rows[3]).toHaveTextContent(/Bière retirée.*Refusée/)
    expect(await axe(container)).toHaveNoViolations()
  })

  it('opens the page of a beer that I still own', async () => {
    open(POSTICHE, { ...POSTICHE, id: 'gone', beerId: 'pipeau', beerName: 'Pipeau' })
    expect(await screen.findByRole('link', { name: /Postiche/ })).toHaveAttribute(
      'href',
      '/app/collection/postiche',
    )
    expect(screen.queryByRole('link', { name: /Pipeau/ })).not.toBeInTheDocument()
  })

  it('says that nothing was sent yet', async () => {
    open()
    expect(await screen.findByText('Tu n’as encore rien ajouté.')).toBeInTheDocument()
  })
})
