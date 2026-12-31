import { onlineManager } from '@tanstack/react-query'
import type { ApiErrorCode } from '../api/errors'
import type { paths } from '../api/generated/schema'
import type { RunningSimulation } from './simulation'

export type SimulatedAnswer<Body> =
  | { readonly kind: 'body' | 'lastBody'; readonly body: Body }
  | { readonly kind: 'bodyAsked'; readonly bodyFor: (asked: URLSearchParams) => Body }
  | { readonly kind: 'refusal'; readonly status: number; readonly code: ApiErrorCode }
  | { readonly kind: 'done' }
  | { readonly kind: 'silent' }
  | { readonly kind: 'broken' }

type InTurn<Body> = readonly [SimulatedAnswer<Body>, ...SimulatedAnswer<Body>[]]
type OnceSent<Body> = {
  readonly write: SimulatedRoute
  readonly before: SimulatedAnswer<Body>
  readonly after: SimulatedAnswer<Body>
}
export type SimulatedReplies<Body> = SimulatedAnswer<Body> | InTurn<Body> | OnceSent<Body>
type Method = 'get' | 'post' | 'put' | 'patch' | 'delete'
type Path = keyof paths

export type SimulatedRoute = {
  [Address in Path]: {
    [Verb in Method]: [paths[Address][Verb]] extends [undefined]
      ? never
      : `${Uppercase<Verb>} ${Address}`
  }[Method]
}[Path]

type BodyIn<Answers> = {
  [Status in keyof Answers]: Status extends 200 | 201 | 202
    ? Answers[Status] extends { content: { 'application/json': infer Body } }
      ? Body
      : never
    : never
}[keyof Answers]

type BodyOf<Name extends SimulatedRoute> = Name extends `${infer Verb} ${infer Address}`
  ? Address extends Path
    ? Lowercase<Verb> extends keyof paths[Address]
      ? paths[Address][Lowercase<Verb>] extends { responses: infer Answers }
        ? BodyIn<Answers>
        : never
      : never
    : never
  : never

export type SimulatedAnswers = {
  readonly [Name in SimulatedRoute]?: SimulatedReplies<BodyOf<Name>>
}

const API_START = '/api'
const NAME_IN_ADDRESS = /\{\w+\}/g
const NO_CONTENT = 204

const routeOf = ({ method, url }: Request) =>
  `${method} ${new URL(url).pathname.replace(API_START, '')}`

const isRoute = (name: string, route: string) =>
  new RegExp(`^${name.replaceAll(NAME_IN_ADDRESS, '[^/]+')}$`).test(route)

const isInTurn = <Body>(answer: SimulatedReplies<Body>): answer is InTurn<Body> =>
  Array.isArray(answer)

const isOnceSent = <Body>(answer: SimulatedReplies<Body>): answer is OnceSent<Body> =>
  'write' in answer

function plannedFor(running: RunningSimulation, route: string): SimulatedAnswer<unknown> | null {
  const planned = Object.entries(running.simulation.answers ?? {}).find(([name]) =>
    isRoute(name, route),
  )
  if (planned === undefined) return null
  const [name, answer] = planned
  if (isOnceSent<unknown>(answer)) {
    const isSent = [...running.writes].some((write) => isRoute(answer.write, write))
    return isSent ? answer.after : answer.before
  }
  if (!isInTurn<unknown>(answer)) return answer
  const turn = running.turns.get(name) ?? 0
  running.turns.set(name, turn + 1)
  return answer[Math.min(turn, answer.length - 1)] ?? answer[0]
}

const givenUp = (signal: AbortSignal) =>
  new Promise<never>((_resolve, reject) => {
    const giveUp = () => reject(new DOMException('The request was aborted.', 'AbortError'))
    if (signal.aborted) giveUp()
    else signal.addEventListener('abort', giveUp, { once: true })
  })

function toResponse(answer: SimulatedAnswer<unknown>, url: string, signal: AbortSignal) {
  if (answer.kind === 'lastBody') onlineManager.setOnline(false)
  if (answer.kind === 'body' || answer.kind === 'lastBody') return Response.json(answer.body)
  if (answer.kind === 'bodyAsked') {
    return Response.json(answer.bodyFor(new URL(url).searchParams))
  }
  if (answer.kind === 'refusal') {
    return Response.json({ code: answer.code }, { status: answer.status })
  }
  if (answer.kind === 'done') return new Response(null, { status: NO_CONTENT })
  if (answer.kind === 'silent') return givenUp(signal)
  throw new TypeError('The simulated server is down.')
}

export async function answerSimulated(
  running: RunningSimulation,
  request: Request,
  signal: AbortSignal,
): Promise<Response> {
  const route = routeOf(request)
  const answer = plannedFor(running, route)
  if (request.method !== 'GET') running.writes.add(route)
  if (running.simulation.isOffline === true)
    return toResponse({ kind: 'broken' }, request.url, signal)
  if (answer !== null) return toResponse(answer, request.url, signal)
  if (request.method === 'GET') return globalThis.fetch(request, { signal })
  return new Response(null, { status: NO_CONTENT })
}
