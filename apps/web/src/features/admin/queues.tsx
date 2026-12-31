import type { ComponentType, ReactElement } from 'react'
import type { AdditionToCheck, BeerToComplete, CatalogGaps, Reviews } from '@/shared/api/client'
import {
  AdditionRow,
  BeerToCompleteRow,
  BreweryToCompleteRow,
  ChangeRow,
  ClaimRow,
  ExtraRow,
  FeedbackRow,
  ReportRow,
  type RowProps,
} from './QueueRows'

export const REVIEW_QUEUES = [
  'reports',
  'newBeers',
  'newCodes',
  'photos',
  'extras',
  'claims',
  'changes',
  'feedback',
] as const

export const GAP_QUEUES = ['incompleteBeers', 'incompleteBreweries', 'beersToFind'] as const

export type ReviewQueue = (typeof REVIEW_QUEUES)[number]
export type GapQueue = (typeof GAP_QUEUES)[number]

export const waitsForMembers = (id: ReviewQueue | GapQueue) => id === 'beersToFind'

export type Queue = {
  readonly id: ReviewQueue | GapQueue
  readonly count: number
  readonly rows: readonly ReactElement[]
}

export function reviewQueues(reviews: Reviews, readAt: number): readonly Queue[] {
  const queueOf = <Waiting extends { readonly id: string }>(
    id: ReviewQueue,
    all: readonly Waiting[],
    Row: ComponentType<RowProps<Waiting>>,
  ): Queue => ({
    id,
    count: all.length,
    rows: all.map((waiting) => <Row key={waiting.id} waiting={waiting} readAt={readAt} />),
  })
  const { additions, extras, claims, changeRequests, reports, feedback } = reviews
  const added = (wanted: AdditionToCheck['kind']) => additions.filter(({ kind }) => kind === wanted)
  return [
    queueOf('reports', reports, ReportRow),
    queueOf('newBeers', added('newBeer'), AdditionRow),
    queueOf('newCodes', added('newCode'), AdditionRow),
    queueOf('photos', added('photo'), AdditionRow),
    queueOf('extras', extras, ExtraRow),
    queueOf('claims', claims, ClaimRow),
    queueOf('changes', changeRequests, ChangeRow),
    queueOf('feedback', feedback, FeedbackRow),
  ]
}

export function gapQueues(gaps: CatalogGaps, readAt: number): readonly Queue[] {
  const rowsOf = (beers: readonly BeerToComplete[]) =>
    beers.map((beer) => <BeerToCompleteRow key={beer.id} waiting={beer} readAt={readAt} />)
  return [
    {
      id: 'incompleteBeers',
      count: gaps.beerCount,
      rows: rowsOf(gaps.beers),
    },
    {
      id: 'incompleteBreweries',
      count: gaps.breweryCount,
      rows: gaps.breweries.map((brewery) => (
        <BreweryToCompleteRow key={brewery.id} brewery={brewery} />
      )),
    },
    {
      id: 'beersToFind',
      count: gaps.toFindCount,
      rows: rowsOf(gaps.toFind),
    },
  ]
}
