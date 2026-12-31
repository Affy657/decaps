import { onlineManager, type QueryKey } from '@tanstack/react-query'
import type { ApiErrorCode } from '../api/errors'
import type { Gtin } from '../domain/gtin'
import type { PhotoProblem } from '../domain/photoProblem'
import type { SimulatedAnswer, SimulatedAnswers, SimulatedRoute } from './simulatedAnswers'

type Remembered = { readonly key: QueryKey; readonly data: unknown; readonly readAt: number }

export type Simulation = {
  readonly path: string
  readonly answers?: SimulatedAnswers
  readonly isOffline?: boolean
  readonly kept?: Readonly<Record<string, string | null>>
  readonly remembered?: readonly Remembered[]
  readonly cameraProblem?: 'NotAllowedError' | 'NotFoundError'
  readonly photoProblem?: PhotoProblem
  readonly scannedCode?: Gtin | null
  readonly isCrashing?: boolean
  readonly isOverflowing?: boolean
  readonly userAgent?: string
}

export type RunningSimulation = {
  readonly id: number
  readonly simulation: Simulation
  readonly kept: Map<string, string | null>
  readonly turns: Map<string, number>
  readonly writes: Set<string>
  readonly isArrived: boolean
}

export const SILENT = { kind: 'silent' } as const
export const BROKEN = { kind: 'broken' } as const
export const DONE = { kind: 'done' } as const

export const answering = <Body>(body: Body) => ({ kind: 'body', body }) as const

export const answeringLast = <Body>(body: Body) => ({ kind: 'lastBody', body }) as const

export const answeringAsked = <Body>(bodyFor: (asked: URLSearchParams) => Body) =>
  ({ kind: 'bodyAsked', bodyFor }) as const

export const refusing = (status: number, code: ApiErrorCode) =>
  ({ kind: 'refusal', status, code }) as const

export const onceSent = <Body>(
  write: SimulatedRoute,
  before: SimulatedAnswer<Body>,
  after: SimulatedAnswer<Body>,
) => ({ write, before, after })

let running: RunningSimulation | null = null
let started = 0
const listeners = new Set<() => void>()

function run(next: RunningSimulation | null): void {
  running = next
  onlineManager.setOnline(isNetworkThere())
  for (const listener of listeners) listener()
}

export const currentSimulation = (): RunningSimulation | null => running

export const isNetworkThere = (): boolean =>
  navigator.onLine && running?.simulation.isOffline !== true

export function startSimulation(simulation: Simulation): void {
  started += 1
  run({
    id: started,
    simulation,
    kept: new Map(Object.entries(simulation.kept ?? {})),
    turns: new Map(),
    writes: new Set(),
    isArrived: false,
  })
}

export function moveSimulation(isArrived: boolean): void {
  if (running !== null) run({ ...running, isArrived })
}

export const stopSimulation = (): void => run(null)

export function onSimulationChange(listener: () => void): () => void {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}
