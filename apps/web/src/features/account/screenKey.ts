const KEY_BYTES = 32

const toHex = (bytes: Uint8Array) =>
  Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('')

export const createScreenKey = (): string =>
  toHex(crypto.getRandomValues(new Uint8Array(KEY_BYTES)))

export async function hashScreenKey(key: string): Promise<string> {
  return toHex(new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(key))))
}
