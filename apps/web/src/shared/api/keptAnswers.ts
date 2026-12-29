import type { Query, QueryCacheNotifyEvent, QueryClient, QueryKey } from '@tanstack/react-query'
import { isNumber, isText, objectOf } from '../guards'
import { currentSimulation } from '../simulation/simulation'
import { copiedMember } from './copies'
import { isMissing } from './errors'
import { MEMBER_ANSWERS } from './phoneCaches'
import { PROFILE_KEY } from './queryClient'

const LONGEST_KEPT_MS = 7 * 24 * 60 * 60_000
const MOST_KEPT = 60

type KeptAnswer = {
  readonly member: string
  readonly version: string
  readonly readAt: number
  readonly key: QueryKey
  readonly data: unknown
}
type Kept = { readonly usable: readonly KeptAnswer[]; readonly others: readonly Request[] }
type Found = { readonly request: Request; readonly answer: KeptAnswer | null }

const isKeptAnswer = objectOf<KeptAnswer>({
  member: isText,
  version: isText,
  readAt: isNumber,
  key: (value): value is QueryKey => Array.isArray(value),
  data: (value): value is unknown => value !== undefined,
})

export const keptOnPhone = { gcTime: LONGEST_KEPT_MS, meta: { isKept: true } } as const

const addressOf = ({ queryHash }: Query) => `/kept-answers/${encodeURIComponent(queryHash)}`

async function find(cache: Cache, request: Request): Promise<Found> {
  const kept: unknown = await (await cache.match(request))?.json().catch(() => null)
  return { request, answer: isKeptAnswer(kept) ? kept : null }
}

async function readKeptAnswers(version: string): Promise<Kept> {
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
  return { usable, others: others.map(({ request }) => request) }
}

function show(client: QueryClient, { key, data, readAt }: KeptAnswer): void {
  const query = client.getQueryCache().build(client, { queryKey: key, ...keptOnPhone })
  if (query.state.data !== undefined || isMissing(query.state.error)) return
  query.setData(data, { updatedAt: readAt, manual: true })
  void client.invalidateQueries({ queryKey: key, exact: true }, { cancelRefetch: false })
}

function memberOf(client: QueryClient): string | null {
  const member = copiedMember()
  const profile = client.getQueryData<{ readonly username: string } | null>(PROFILE_KEY)
  return (profile?.username ?? member) === member ? member : null
}

function answerOf(client: QueryClient, query: Query, version: string): KeptAnswer | null {
  const member = memberOf(client)
  const { data, dataUpdatedAt: readAt } = query.state
  return member === null ? null : { member, version, readAt, key: query.queryKey, data }
}

async function keepAnswer(address: string, answer: KeptAnswer): Promise<void> {
  const cache = await caches.open(MEMBER_ANSWERS)
  await cache.put(address, Response.json(answer))
}

async function forgetAnswers(requests: readonly RequestInfo[]): Promise<void> {
  const cache = await caches.open(MEMBER_ANSWERS)
  await Promise.all(requests.map((request) => cache.delete(request)))
}

const isGone = (event: QueryCacheNotifyEvent) =>
  event.type === 'removed' || (event.type === 'updated' && isMissing(event.query.state.error))

const isSaidByServer = (event: QueryCacheNotifyEvent) =>
  event.type === 'updated' && event.action.type === 'success' && event.action.manual !== true

const NOTHING_KEPT: Kept = { usable: [], others: [] }
const ignore = () => undefined

export async function keepAnswers(client: QueryClient, version: string): Promise<void> {
  if (!('caches' in globalThis)) return
  const written = new Set<string>()
  let lastStep = Promise.resolve()
  const inTurn = (step: () => Promise<void>) => {
    lastStep = lastStep.then(step).catch(ignore)
  }
  client.getQueryCache().subscribe((event) => {
    const { query } = event
    if (query.meta?.isKept !== true || currentSimulation() !== null) return
    const address = addressOf(query)
    if (isGone(event)) inTurn(() => forgetAnswers([address]))
    const answer = isSaidByServer(event) ? answerOf(client, query, version) : null
    if (answer === null) return
    written.add(address)
    inTurn(() => keepAnswer(address, answer))
  })
  const { usable, others } = await readKeptAnswers(version).catch(() => NOTHING_KEPT)
  for (const answer of usable) show(client, answer)
  const outdated = others.filter(({ url }) => !written.has(new URL(url).pathname))
  await forgetAnswers(outdated).catch(ignore)
}
