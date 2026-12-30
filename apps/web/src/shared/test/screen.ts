import { vi } from 'vitest'

type HeldScreen = { readonly release: () => Promise<void> }

export function stubScreenLock(answer?: () => Promise<HeldScreen>) {
  const locks: HeldScreen[] = []
  const hold = () => {
    const held = { release: vi.fn(() => Promise.resolve()) }
    locks.push(held)
    return Promise.resolve(held)
  }
  const request = vi.fn<(type: WakeLockType) => Promise<HeldScreen>>(answer ?? hold)
  Object.defineProperty(navigator, 'wakeLock', { configurable: true, value: { request } })
  return { request, locks }
}

export function removeScreenLock(): void {
  Reflect.deleteProperty(navigator, 'wakeLock')
}

export function showPage(visibilityState: DocumentVisibilityState): void {
  Object.defineProperty(document, 'visibilityState', { configurable: true, value: visibilityState })
  document.dispatchEvent(new Event('visibilitychange'))
}

export function forgetPageVisibility(): void {
  Reflect.deleteProperty(document, 'visibilityState')
}
