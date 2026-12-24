import { screen, within } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { axe } from 'vitest-axe'
import { refusal, stubApi } from '@/shared/test/answers'
import { openAdmin } from './openAdmin'
import { addedBeerWith, additionWith } from './testReviews'

const answerWith = (additions: readonly unknown[]) =>
  stubApi({ 'GET /admin/reviews': () => Response.json({ additions }) })

describe('ReviewsPage', () => {
  afterEach(() => vi.unstubAllGlobals())

  it('lists the new beers, then the new barcodes, each leading to its review', async () => {
    answerWith([
      additionWith({
        id: 'code-1',
        kind: 'newCode',
        member: 'Inès',
        beer: addedBeerWith({ name: 'Toc Pils' }),
      }),
      additionWith({ id: 'beer-1' }),
      additionWith({ id: 'beer-2', member: null, beer: addedBeerWith({ name: 'Pipeau' }) }),
    ])
    const { container } = openAdmin('/app/admin/reviews')
    const beers = within(await screen.findByRole('list', { name: 'Nouvelles fiches' }))
    expect(beers.getAllByRole('link').map((link) => link.textContent)).toEqual([
      'Canular CeriseAujourd’hui, par Lucas',
      'PipeauAujourd’hui, compte supprimé',
    ])
    expect(beers.getAllByRole('link')[0]).toHaveAttribute('href', '/app/admin/reviews/beer-1')
    const codes = within(screen.getByRole('list', { name: 'Nouveaux codes-barres' }))
    expect(codes.getByRole('link')).toHaveTextContent('Toc PilsAujourd’hui, par Inès')
    expect(screen.getByRole('link', { name: 'Fusionner deux fiches' })).toHaveAttribute(
      'href',
      '/app/admin/merge',
    )
    expect(await axe(container)).toHaveNoViolations()
  })

  it('keeps a kind without an addition out of the page', async () => {
    answerWith([additionWith()])
    openAdmin('/app/admin/reviews')
    await screen.findByRole('list', { name: 'Nouvelles fiches' })
    expect(screen.queryByText('Nouveaux codes-barres')).not.toBeInTheDocument()
  })

  it('says when everything is checked', async () => {
    answerWith([])
    openAdmin('/app/admin/reviews')
    expect(await screen.findByRole('heading', { name: 'Tout est vérifié' })).toBeInTheDocument()
  })

  it('offers to try again when the server refuses', async () => {
    stubApi({ 'GET /admin/reviews': refusal(404, 'unexpected') })
    openAdmin('/app/admin/reviews')
    expect(await screen.findByRole('alert')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Réessayer' })).toBeInTheDocument()
  })
})
