import type { QueryKey } from '@tanstack/react-query'
import { isNumber, isText, objectOf, type Guard } from '../guards'
import { currentSimulation } from '../simulation/simulation'
import { forget, keep, readKeptData } from '../storage'
import { MEMBER_ANSWERS, MEMBER_PHOTOS } from './phoneCaches'

const COPY_NAMES = { profile: 'profile-copy', collection: 'collection-copy' } as const
export type CopiedSubject = keyof typeof COPY_NAMES

type Copy<Data> = { readonly readAt: number; readonly data: Data }

export const NO_COPY = { [COPY_NAMES.profile]: null, [COPY_NAMES.collection]: null }

export const writtenCopy = (subject: CopiedSubject, data: unknown, readAt = Date.now()) => ({
  [COPY_NAMES[subject]]: JSON.stringify({ readAt, data }),
})

export function readCopy<Data>(subject: CopiedSubject, isData: Guard<Data>): Copy<Data> | null {
  const kept = readKeptData(COPY_NAMES[subject])
  return objectOf<Copy<Data>>({ readAt: isNumber, data: isData })(kept) ? kept : null
}

export function keepCopy(subject: CopiedSubject, data: unknown, readAt?: number): void {
  Object.entries(writtenCopy(subject, data, readAt)).forEach(([name, copy]) => keep(name, copy))
}

export function changeCopy<Data>(
  subject: CopiedSubject,
  isData: Guard<Data>,
  change: (data: Data) => Data,
): void {
  const copy = readCopy(subject, isData)
  if (copy !== null) keepCopy(subject, change(copy.data), copy.readAt)
}

export const copiedMember = (): string | null =>
  readCopy('profile', objectOf({ username: isText }))?.data.username ?? null

function forgetCaches(): void {
  if (currentSimulation() !== null || !('caches' in globalThis)) return
  for (const name of [MEMBER_ANSWERS, MEMBER_PHOTOS]) caches.delete(name).catch(() => undefined)
}

export function forgetCopies(): void {
  Object.values(COPY_NAMES).forEach((name) => forget(name))
  forgetCaches()
}

const isCopied = (subject: unknown): subject is CopiedSubject =>
  typeof subject === 'string' && Object.hasOwn(COPY_NAMES, subject)

export function copyAnswer([subject]: QueryKey, data: unknown): void {
  if (!isCopied(subject)) return
  if (subject === 'profile' && data === null) forgetCopies()
  else keepCopy(subject, data)
}

type Reading = { readonly state: { readonly dataUpdateCount: number } }

export const startingFromCopy = <Data>(
  subject: CopiedSubject,
  isData: Guard<Data>,
  staleTime: number,
) => ({
  initialData: () => readCopy(subject, isData)?.data,
  initialDataUpdatedAt: () => readCopy(subject, isData)?.readAt,
  staleTime: ({ state }: Reading) => (state.dataUpdateCount === 0 ? 0 : staleTime),
})
