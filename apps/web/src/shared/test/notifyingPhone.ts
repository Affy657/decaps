import { vi } from 'vitest'

const SUBSCRIPTION = {
  endpoint: 'https://web.push.apple.com/device',
  keys: { p256dh: 'public-key', auth: 'secret' },
}

type Phone = {
  readonly permission?: NotificationPermission
  readonly answer?: NotificationPermission
  readonly subscribed?: boolean
  readonly registered?: boolean
}

export function stubNotifyingPhone({
  permission = 'default',
  answer = 'granted',
  subscribed = false,
  registered = true,
}: Phone = {}) {
  let isSubscribed = subscribed
  const subscription = {
    toJSON: () => SUBSCRIPTION,
    unsubscribe: vi.fn(() => {
      isSubscribed = false
      return Promise.resolve(true)
    }),
  }
  const pushManager = {
    getSubscription: () => Promise.resolve(isSubscribed ? subscription : null),
    subscribe: vi.fn(() => {
      isSubscribed = true
      return Promise.resolve(subscription)
    }),
  }
  const notification = {
    permission,
    requestPermission: vi.fn(() => {
      notification.permission = answer
      return Promise.resolve(answer)
    }),
  }
  vi.stubGlobal('Notification', notification)
  vi.stubGlobal('PushManager', vi.fn())
  Object.defineProperty(navigator, 'serviceWorker', {
    configurable: true,
    value: {
      getRegistration: () => Promise.resolve(registered ? { pushManager } : undefined),
    },
  })
  return { pushManager, subscription, notification }
}

export function forgetNotifyingPhone() {
  Reflect.deleteProperty(navigator, 'serviceWorker')
  vi.unstubAllGlobals()
}
