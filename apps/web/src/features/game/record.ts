import { keep, readKept } from '@/shared/storage'

export const RECORD_NAME = 'cap-queue-record'

const FIRST_CAP = 1

export function readRecord(): number {
  const kept = Number(readKept(RECORD_NAME))
  return Number.isSafeInteger(kept) && kept > FIRST_CAP ? kept : FIRST_CAP
}

export const keepRecord = (capCount: number): void => keep(RECORD_NAME, String(capCount))
