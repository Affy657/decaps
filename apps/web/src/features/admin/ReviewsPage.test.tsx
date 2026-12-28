import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { axe } from 'vitest-axe'
import type { Reviews } from '@/shared/api/client'
import { refusal, stubApi } from '@/shared/test/answers'
import { openAdmin } from './openAdmin'
import {
  addedBeerWith,
  additionWith,
  changeWith,
  claimWith,
  feedbackWith,
  reportWith,
  reviewsWith,
} from './testReviews'

const answerWith = (reviews: Partial<Reviews>) =>
  stubApi({ 'GET /admin/reviews': () => Response.json(reviewsWith(reviews)) })

describe('ReviewsPage', () => {
  afterEach(() => vi.unstubAllGlobals())

  it('lists the new beers, then the new barcodes, each leading to its review', async () => {
    answerWith({
      additions: [
        additionWith({
          id: 'code-1',
          kind: 'newCode',
          member: 'Inès',
          beer: addedBeerWith({ name: 'Toc Pils' }),
        }),
        additionWith({ id: 'beer-1' }),
        additionWith({ id: 'beer-2', member: null, beer: addedBeerWith({ name: 'Pipeau' }) }),
      ],
    })
    const { container } = openAdmin('/app/admin/reviews')
    const beers = within(await screen.findByRole('list', { name: 'Nouvelles fiches' }))
    expect(beers.getAllByRole('link').map((link) => link.textContent)).toEqual([
      'Canular CeriseAujourd’hui, par Lucas',
      'PipeauAujourd’hui, compte supprimé',
    ])
    expect(beers.getAllByRole('link')[0]).toHaveAttribute('href', '/app/admin/reviews/beer-1')
    const codes = within(screen.getByRole('list', { name: 'Nouveaux codes-barres' }))
    expect(codes.getByRole('link')).toHaveTextContent('Toc PilsAujourd’hui, par Inès')
    expect(screen.getByRole('link', { name: 'Corriger une fiche' })).toHaveAttribute(
      'href',
      '/app/admin/beers',
    )
    expect(screen.getByRole('link', { name: 'Fusionner deux fiches' })).toHaveAttribute(
      'href',
      '/app/admin/merge',
    )
    expect(await axe(container)).toHaveNoViolations()
  })

  it('lists the disputed barcodes and the suggested changes', async () => {
    answerWith({ claims: [claimWith()], changeRequests: [changeWith({ member: null })] })
    const { container } = openAdmin('/app/admin/reviews')
    const claims = within(await screen.findByRole('list', { name: 'Codes contestés' }))
    expect(claims.getByRole('link')).toHaveTextContent('Canular CeriseAujourd’hui, par Lucas')
    expect(claims.getByRole('link')).toHaveAttribute('href', '/app/admin/claims/claim-1')
    const changes = within(screen.getByRole('list', { name: 'Changements proposés' }))
    expect(changes.getByRole('link')).toHaveTextContent(
      'Canular CeriseAujourd’hui, compte suppriméCouleur',
    )
    expect(changes.getByRole('link')).toHaveAttribute('href', '/app/admin/changes/change-1')
    expect(await axe(container)).toHaveNoViolations()
  })

  it('counts the changes that a member suggests together', async () => {
    const corrections = [
      { field: 'name', value: 'Canular Griotte' },
      { field: 'color', value: 'red' },
    ] as const
    answerWith({ changeRequests: [changeWith({ corrections: [...corrections] })] })
    openAdmin('/app/admin/reviews')
    const changes = within(await screen.findByRole('list', { name: 'Changements proposés' }))
    expect(changes.getByRole('link')).toHaveTextContent('Aujourd’hui, 2 changements, par Lucas')
  })

  it('lists the reported profiles before the beers, each leading to its review', async () => {
    answerWith({
      additions: [additionWith()],
      reports: [
        reportWith(),
        reportWith({ id: 'report-2', username: 'Zoé', subject: 'username' }),
        reportWith({ id: 'report-3', username: 'Sam', subject: 'photo', photo: '/api/one' }),
      ],
    })
    const { container } = openAdmin('/app/admin/reviews')
    const reports = within(await screen.findByRole('list', { name: 'Profils signalés' }))
    expect(reports.getAllByRole('link').map((link) => link.textContent)).toEqual([
      'HHugoAujourd’hui, description signalée',
      'ZZoéAujourd’hui, pseudo signalé',
      'SamAujourd’hui, photo signalée',
    ])
    expect(reports.getAllByRole('link')[0]).toHaveAttribute('href', '/app/admin/reports/report-1')
    expect(screen.getAllByRole('list')[0]).toHaveAccessibleName('Profils signalés')
    expect(await axe(container)).toHaveNoViolations()
  })

  it('lists what the members wrote, with its author', async () => {
    answerWith({
      feedback: [
        feedbackWith({ text: 'Trier par marque.' }),
        feedbackWith({ id: 'feedback-2', kind: 'problem', text: 'La lampe reste allumée.' }),
      ],
    })
    const { container } = openAdmin('/app/admin/reviews')
    const received = within(await screen.findByRole('list', { name: 'Retours des membres' }))
    const links = received.getAllByRole('link')
    expect(links.map((link) => link.textContent)).toEqual([
      'LTrier par marque.Aujourd’hui, une idée, par Lucas',
      'LLa lampe reste allumée.Aujourd’hui, un problème, par Lucas',
    ])
    expect(links[0]).toHaveAttribute('href', '/app/admin/feedback/feedback-1')
    expect(await axe(container)).toHaveNoViolations()
  })

  it('lists the suspended accounts, even when nothing waits', async () => {
    answerWith({
      suspendedMembers: [
        {
          username: 'Lucas',
          badgeColor: 'green',
          photo: null,
          deletionAt: '2027-02-01T12:00:00Z',
        },
      ],
    })
    const { container } = openAdmin('/app/admin/reviews')
    const suspended = within(await screen.findByRole('list', { name: 'Comptes suspendus' }))
    expect(suspended.getByRole('link')).toHaveTextContent('Supprimé le 1er février')
    expect(suspended.getByRole('link')).toHaveAttribute('href', '/app/admin/members/Lucas')
    expect(screen.queryByText('Tout est vérifié')).not.toBeInTheDocument()
    expect(await axe(container)).toHaveNoViolations()
  })

  it('counts everything that waits', async () => {
    answerWith({
      additions: [additionWith()],
      claims: [claimWith()],
      changeRequests: [changeWith()],
      reports: [reportWith()],
      feedback: [feedbackWith()],
    })
    openAdmin('/app/admin/reviews')
    await screen.findByRole('list', { name: 'Codes contestés' })
    expect(screen.getByText('5')).toBeInTheDocument()
  })

  it('keeps a kind without anything to check out of the page', async () => {
    answerWith({ additions: [additionWith()] })
    openAdmin('/app/admin/reviews')
    await screen.findByRole('list', { name: 'Nouvelles fiches' })
    for (const title of [
      'Profils signalés',
      'Nouveaux codes-barres',
      'Codes contestés',
      'Changements proposés',
      'Retours des membres',
    ]) {
      expect(screen.queryByText(title)).not.toBeInTheDocument()
    }
  })

  it('says when everything is checked', async () => {
    answerWith({})
    openAdmin('/app/admin/reviews')
    expect(await screen.findByRole('heading', { name: 'Tout est vérifié' })).toBeInTheDocument()
  })

  it('offers to try again when the server refuses', async () => {
    stubApi({ 'GET /admin/reviews': refusal(404, 'unexpected') })
    openAdmin('/app/admin/reviews')
    expect(await screen.findByRole('alert')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Réessayer' })).toBeInTheDocument()
  })

  it('folds a long queue, and still counts all of it', async () => {
    const additions = Array.from({ length: 12 }, (_, place) =>
      additionWith({ id: `beer-${place}` }),
    )
    answerWith({ additions })
    openAdmin('/app/admin/reviews')
    const beers = within(await screen.findByRole('list', { name: 'Nouvelles fiches' }))
    expect(beers.getAllByRole('link')).toHaveLength(10)
    expect(screen.getByText('12')).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Voir les 2 autres' }))
    expect(beers.getAllByRole('link')).toHaveLength(12)
  })
})
