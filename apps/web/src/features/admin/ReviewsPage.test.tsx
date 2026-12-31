import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { axe } from 'vitest-axe'
import type { Reviews, SuspendedMember } from '@/shared/api/client'
import { refusal, stubApi } from '@/shared/test/answers'
import { openAdmin } from './openAdmin'
import {
  addedBeerWith,
  additionWith,
  beerToCompleteWith,
  breweryToCompleteWith,
  changeWith,
  claimWith,
  extraAdditionWith,
  feedbackWith,
  gapsWith,
  reportWith,
  reviewsWith,
} from './testReviews'

const suspendedMemberWith = (changes: Partial<SuspendedMember>): SuspendedMember => ({
  username: 'Lucas',
  badgeColor: 'green',
  photo: null,
  deletionAt: '2027-02-01T12:00:00Z',
  ...changes,
})
const answerWith = (reviews: Partial<Reviews>, gaps = gapsWith()) =>
  stubApi({
    'GET /admin/reviews': () => Response.json(reviewsWith(reviews)),
    'GET /admin/catalog-gaps': () => Response.json(gaps),
  })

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
    expect(screen.getByRole('link', { name: 'Bières' })).toHaveAttribute('href', '/app/admin/beers')
    expect(screen.getByRole('link', { name: 'Ce qui sert' })).toHaveAttribute(
      'href',
      '/app/admin/usage',
    )
    expect(screen.getByRole('link', { name: 'Fusionner deux fiches' })).toHaveAttribute(
      'href',
      '/app/admin/merge',
    )
    expect(await axe(container)).toHaveNoViolations()
  })

  it('lists the photos of the beers that had none', async () => {
    answerWith({ additions: [additionWith({ kind: 'photo' })] })
    openAdmin('/app/admin/reviews')
    const photos = within(await screen.findByRole('list', { name: 'Photos envoyées' }))
    expect(photos.getByRole('link')).toHaveTextContent('Canular CeriseAujourd’hui, par Lucas')
    expect(photos.getByRole('link')).toHaveAttribute('href', '/app/admin/reviews/addition-1')
    expect(screen.queryByRole('list', { name: 'Nouvelles fiches' })).not.toBeInTheDocument()
  })

  it('lists the cans that members added', async () => {
    answerWith({ extras: [extraAdditionWith()] })
    openAdmin('/app/admin/reviews')
    const cans = within(await screen.findByRole('list', { name: 'Nouvelles canettes' }))
    expect(cans.getByRole('link')).toHaveTextContent('Turbo MouetteAujourd’hui, par Lucas')
    expect(cans.getByRole('link')).toHaveAttribute('href', '/app/admin/extras/extra-addition-1')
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
      suspendedMembers: [suspendedMemberWith({})],
    })
    const { container } = openAdmin('/app/admin/reviews')
    const suspended = within(await screen.findByRole('list', { name: 'Comptes suspendus' }))
    expect(suspended.getByRole('link')).toHaveTextContent('Supprimé le 1er février')
    expect(suspended.getByRole('link')).toHaveAttribute('href', '/app/admin/members/Lucas')
    expect(screen.queryByText('Tout est à jour')).not.toBeInTheDocument()
    expect(await axe(container)).toHaveNoViolations()
  })

  it('says when a member added a beer to complete', async () => {
    const addedAt = new Date().toISOString()
    const blank = beerToCompleteWith({ id: 'pipeau', name: 'Pipeau', addedAt, isBlank: true })
    answerWith({}, gapsWith({ beers: [blank, beerToCompleteWith({ addedAt })] }))
    openAdmin('/app/admin/reviews')
    const beers = within(await screen.findByRole('list', { name: 'Bières à compléter' }))
    expect(beers.getAllByRole('link').map((link) => link.textContent)).toEqual([
      expect.stringContaining('PipeauAujourd’hui, par un membreSans données'),
      expect.stringContaining('Toc PilsAujourd’hui, par un membre. Manque : photo, histoire'),
    ])
  })

  it('lists the beers and the breweries to complete, with what they miss', async () => {
    answerWith(
      {},
      gapsWith({
        beers: [
          beerToCompleteWith({
            id: 'canular-cerise',
            name: 'Canular Cerise',
            memberCount: 1,
            toCheck: true,
            isBlank: true,
            gaps: ['style', 'alcoholByVolume', 'photo', 'brewery', 'story'],
          }),
          beerToCompleteWith(),
        ],
        breweries: [
          breweryToCompleteWith(),
          breweryToCompleteWith({ id: 'postiche', name: 'Brasserie Postiche', isBlank: true }),
        ],
      }),
    )
    const { container } = openAdmin('/app/admin/reviews')
    const beers = within(await screen.findByRole('list', { name: 'Bières à compléter' }))
    expect(beers.getAllByRole('link').map((link) => link.textContent)).toEqual([
      expect.stringContaining('Canular Cerise1 membreÀ vérifierSans données'),
      expect.stringContaining('Toc PilsManque : photo, histoire'),
    ])
    expect(beers.getAllByRole('link')[0]).toHaveAttribute('href', '/app/admin/beers/canular-cerise')
    const breweries = within(screen.getByRole('list', { name: 'Brasseries à compléter' }))
    expect(breweries.getAllByRole('link').map((link) => link.textContent)).toEqual([
      'Brasserie de la FacticeManque : année de création, histoire, lieu sur la carte',
      'Brasserie Postiche4 bièresSans données',
    ])
    expect(breweries.getAllByRole('link')[0]).toHaveAttribute(
      'href',
      '/app/admin/breweries/factice',
    )
    expect(await axe(container)).toHaveNoViolations()
  })

  it('sets apart the beers that nobody scanned yet, after everything else', async () => {
    const toFind = Array.from({ length: 6 }, (_, index) =>
      beerToCompleteWith({ id: `beer-${index}`, name: `Bobard ${index}`, memberCount: 0 }),
    )
    answerWith({}, gapsWith({ beers: [beerToCompleteWith()], toFind }))
    const { container } = openAdmin('/app/admin/reviews')
    const waiting = within(await screen.findByRole('region', { name: 'Bières à trouver' }))
    expect(waiting.getAllByRole('listitem')).toHaveLength(5)
    expect(waiting.getByRole('link', { name: 'Voir les 6' })).toHaveAttribute(
      'href',
      '/app/admin/queues/beersToFind',
    )
    const complete = within(screen.getByRole('list', { name: 'Bières à compléter' }))
    expect(complete.getAllByRole('link').map((link) => link.textContent)).toEqual([
      expect.stringContaining('Toc Pils'),
    ])
    expect(
      screen.getAllByRole('heading', { level: 2 }).map((heading) => heading.textContent),
    ).toEqual(['Bières à compléter', 'Bières à trouver'])
    expect(await axe(container)).toHaveNoViolations()
  })

  it('shows the beers to find when they are all that is left', async () => {
    answerWith({}, gapsWith({ toFind: [beerToCompleteWith()] }))
    openAdmin('/app/admin/reviews')
    expect(await screen.findByRole('list', { name: 'Bières à trouver' })).toBeInTheDocument()
    expect(screen.queryByText('Tout est à jour')).not.toBeInTheDocument()
  })

  it('counts each kind, and shows its first five', async () => {
    const additions = Array.from({ length: 7 }, (_, index) =>
      additionWith({ id: `beer-${index}`, beer: addedBeerWith({ name: `Pipeau ${index}` }) }),
    )
    answerWith({ additions, claims: [claimWith()] })
    openAdmin('/app/admin/reviews')
    const beers = await screen.findByRole('region', { name: 'Nouvelles fiches' })
    expect(within(beers).getByText('7')).toBeInTheDocument()
    expect(within(beers).getAllByRole('listitem')).toHaveLength(5)
    expect(within(beers).getByRole('link', { name: 'Voir les 7' })).toHaveAttribute(
      'href',
      '/app/admin/queues/newBeers',
    )
    const claims = screen.getByRole('region', { name: 'Codes contestés' })
    expect(within(claims).getByText('1')).toBeInTheDocument()
    expect(within(claims).queryByRole('link', { name: /Voir les/ })).not.toBeInTheDocument()
  })

  it('keeps the reviews in reach when the pages to complete do not load', async () => {
    stubApi({
      'GET /admin/reviews': () => Response.json(reviewsWith({ additions: [additionWith()] })),
      'GET /admin/catalog-gaps': refusal(404, 'unexpected'),
    })
    openAdmin('/app/admin/reviews')
    expect(await screen.findByRole('button', { name: 'Réessayer' })).toBeInTheDocument()
    expect(screen.getByRole('list', { name: 'Nouvelles fiches' })).toBeInTheDocument()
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
      'Bières à compléter',
      'Brasseries à compléter',
      'Bières à trouver',
    ]) {
      expect(screen.queryByText(title)).not.toBeInTheDocument()
    }
  })

  it('says when nothing is left to do', async () => {
    answerWith({})
    openAdmin('/app/admin/reviews')
    expect(await screen.findByRole('heading', { name: 'Tout est à jour' })).toBeInTheDocument()
  })

  it('offers to try again when the server refuses', async () => {
    stubApi({ 'GET /admin/reviews': refusal(404, 'unexpected') })
    openAdmin('/app/admin/reviews')
    expect(await screen.findByRole('alert')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Réessayer' })).toBeInTheDocument()
  })

  it('folds a long list of suspended accounts', async () => {
    const suspendedMembers = Array.from({ length: 7 }, (_, place) =>
      suspendedMemberWith({ username: `Membre ${place}` }),
    )
    answerWith({ suspendedMembers })
    openAdmin('/app/admin/reviews')
    const members = within(await screen.findByRole('list', { name: 'Comptes suspendus' }))
    expect(members.getAllByRole('link')).toHaveLength(5)
    await userEvent.click(screen.getByRole('button', { name: 'Voir les 2 autres' }))
    expect(members.getAllByRole('link')).toHaveLength(7)
  })
})
