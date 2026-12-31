import { checkAnswer, dataOf } from '@/shared/api/answers'
import { apiClient } from '@/shared/api/client'
import { WordedError } from '@/shared/api/problem'
import type { Texts } from '@/shared/i18n/texts'
import { currentSimulation } from '@/shared/simulation/simulation'

export class NotificationsBlocked extends WordedError {
  textIn(texts: Texts): string {
    return texts.notifications.blocked
  }
}

const canNotify = () =>
  currentSimulation() === null &&
  'serviceWorker' in navigator &&
  'PushManager' in window &&
  'Notification' in window

async function findPushManager(): Promise<PushManager | null> {
  if (!canNotify()) return null
  const registration = await navigator.serviceWorker.getRegistration()
  return registration?.pushManager ?? null
}

async function findSubscription(): Promise<PushSubscription | null> {
  const push = await findPushManager()
  return push === null || Notification.permission !== 'granted' ? null : push.getSubscription()
}

async function sendAddress(subscription: PushSubscription): Promise<void> {
  const { endpoint = null, keys } = subscription.toJSON()
  const body = {
    address: endpoint,
    publicKey: keys?.['p256dh'] ?? null,
    secret: keys?.['auth'] ?? null,
  }
  checkAnswer(await apiClient.PUT('/me/device', { body }))
}

export async function areNotificationsOn(): Promise<boolean | null> {
  return (await findPushManager()) === null ? null : (await findSubscription()) !== null
}

export async function turnNotificationsOn(): Promise<void> {
  const permission = await Notification.requestPermission()
  if (permission === 'denied') throw new NotificationsBlocked()
  const push = await findPushManager()
  if (permission !== 'granted' || push === null) return
  const { key } = dataOf(await apiClient.GET('/me/push-key'))
  await (await push.getSubscription())?.unsubscribe()
  const subscription = await push.subscribe({ userVisibleOnly: true, applicationServerKey: key })
  try {
    await sendAddress(subscription)
  } catch (error) {
    await subscription.unsubscribe()
    throw error
  }
}

export async function turnNotificationsOff(): Promise<void> {
  checkAnswer(await apiClient.DELETE('/me/device'))
  await (await findSubscription())?.unsubscribe()
}

export async function keepNotifications(): Promise<void> {
  try {
    const subscription = await findSubscription()
    if (subscription !== null) await sendAddress(subscription)
  } catch {
    return
  }
}

export async function leaveNotifications(): Promise<void> {
  try {
    await (await findSubscription())?.unsubscribe()
  } catch {
    return
  }
}
