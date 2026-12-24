import { useSyncExternalStore } from 'react'

type InstallationOffer = Event & { readonly prompt: () => Promise<unknown> }

export type InstallationWay = 'offer' | 'safari' | 'menu'

const APP_WINDOW = '(display-mode: standalone)'

let offer: InstallationOffer | 'accepted' | null = null
const listeners = new Set<() => void>()

function keepOffer(next: typeof offer): void {
  offer = next
  for (const listener of listeners) listener()
}

const isOffer = (event: Event): event is InstallationOffer => 'prompt' in event

export function watchInstallationOffer(): void {
  addEventListener('beforeinstallprompt', (event) => {
    if (!isOffer(event)) return
    event.preventDefault()
    keepOffer(event)
  })
  addEventListener('appinstalled', () => keepOffer('accepted'))
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

const isInstalled = () => matchMedia(APP_WINDOW).matches

function isApplePhone(): boolean {
  const { userAgent, maxTouchPoints } = navigator
  return /iPhone|iPad/.test(userAgent) || (userAgent.includes('Macintosh') && maxTouchPoints > 1)
}

export function useInstallationWay(): InstallationWay | null {
  const current = useSyncExternalStore(subscribe, () => offer)
  if (current === 'accepted' || isInstalled()) return null
  if (current !== null) return 'offer'
  return isApplePhone() ? 'safari' : 'menu'
}

export function acceptOffer(): void {
  if (offer === null || offer === 'accepted') return
  void offer.prompt()
  keepOffer(null)
}
