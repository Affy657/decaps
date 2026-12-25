import { vi } from 'vitest'

export function stubVibrator() {
  const vibrator = vi.fn<(pattern: VibratePattern) => boolean>(() => true)
  Object.defineProperty(navigator, 'vibrate', { configurable: true, value: vibrator })
  return vibrator
}

export function removeVibrator(): void {
  Reflect.deleteProperty(navigator, 'vibrate')
}
