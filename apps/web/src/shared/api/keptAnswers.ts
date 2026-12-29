import type { Query, QueryClient, QueryKey } from '@tanstack/react-query'
import { isNumber, isText, objectOf } from '../guards'
import { currentSimulation } from '../simulation/simulation'
import { copiedMember } from './copies'
import { isMissing } from './errors'
import { MEMBER_ANSWERS } from './phoneCaches'

const DAY_MS = 24 * 60 * 60_000
const LONGEST_KEPT_MS = 7 * DAY_MS
const MOST_KEPT = 60

type KeptAnswer = {
  readonly member: string
  readonly version: string
  readonly readAt: number
  readonly key: QueryKey
  readonly data: unknown
}
type Found = { readonly request: Request; readonly answer: KeptAnswer | null }

const isKeptAnswer = objectOf<KeptAnswer>({
  member: isText,
  version: isText,
  readAt: isNumber,
  key: (value): value is QueryKey => Array.isArray(value),
  data: (value): value is unknown => value !== undefined,
})

export const keptOnPhone = { gcTime: DAY_MS, meta: { isKept: true } } as const

const addressOf = ({ queryHash }: Query) => `/kept-answers/${encodeURIComponent(queryHash)}`

async function find(cache: Cache, request: Request): Promise<Found> {
  const kept: unknown = await (await cache.match(request))?.json().catch(() => null)
  return { request, answer: isKeptAnswer(kept) ? kept : null }
}

async function readKeptAnswers(version: string): Promise<readonly KeptAnswer[]> {
  const cache = await caches.open(MEMBER_ANSWERS)
  const found = await Promise.all((await cache.keys()).map((request) => find(cache, request)))
  const member = copiedMember()
  const oldest = Date.now() - LONGEST_KEPT_MS
  const usable = found
    .flatMap(({ answer }) => answer ?? [])
    .filter((answer) => answer.member === member && answer.version === version)
    .filter(({ readAt }) => readAt >= oldest)
    .toSorted((one, other) => other.readAt - one.readAt)
    .slice(0, MOST_KEPT)
  const others = found.filter(({ answer }) => answer === null || !usable.includes(answer))
  await Promise.all(others.map(({ request }) => cache.delete(request)))
  return usable
}

function show(client: QueryClient, { key, data, readAt }: KeptAnswer): void {
  const query = client.getQueryCache().build(client, { queryKey: key, ...keptOnPhone })
  if (query.state.data !== undefined) return
  query.setData(data, { updatedAt: readAt, manual: true })
  query.invalidate()
}

async function keepAnswer(query: Query, version: string): Promise<void> {
  const member = copiedMember()
  if (member === null) return
  const { data, dataUpdatedAt: readAt } = query.state
  const answer: KeptAnswer = { member, version, readAt, key: query.queryKey, data }
  const cache = await caches.open(MEMBER_ANSWERS)
  await cache.put(addressOf(query), Response.json(answer))
}

async function forgetAnswer(query: Query): Promise<void> {
  const cache = await caches.open(MEMBER_ANSWERS)
  await cache.delete(addressOf(query))
}

const ignore = () => undefined

export async function keepAnswers(client: QueryClient, version: string): Promise<void> {
  if (!('caches' in globalThis)) return
  const shown = await readKeptAnswers(version).catch(() => [])
  for (const answer of shown) show(client, answer)
  client.getQueryCache().subscribe((event) => {
    if (event.type !== 'updated' || currentSimulation() !== null) return
    const { query, action } = event
    if (query.meta?.isKept !== true) return
    if (action.type === 'success') keepAnswer(query, version).catch(ignore)
    if (action.type === 'error' && isMissing(action.error)) forgetAnswer(query).catch(ignore)
  })
}
