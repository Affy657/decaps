import { keep, readKept } from '@/shared/storage'

const KEY_BYTES = 32

const toHex = (bytes: Uint8Array) =>
  Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('')

export const createScreenKey = (): string =>
  toHex(crypto.getRandomValues(new Uint8Array(KEY_BYTES)))

export function readOrCreateScreenKey(name: string): string {
  const kept = readKept(name)
  if (kept !== null) return kept
  const key = createScreenKey()
  keep(name, key)
  return key
}

export async function hashScreenKey(key: string): Promise<string> {
  return toHex(new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(key))))
}
