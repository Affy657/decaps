import { afterEach, describe, expect, it, vi } from 'vitest'
import { freshness } from '@/shared/api/freshness'
import {
  countNew,
  openNotification,
  showCountOnIcon,
  showNotification,
  visitFromNotifications,
} from './notifications'

const ORIGIN = 'https://decaps.example'
const SHOWN = {
  title: 'Lucas te suit',
  lang: 'fr',
  tag: 'follower-Lucas',
  navigate: `${ORIGIN}/app/members/Lucas`,
}

describe('showNotification', () => {
  it('shows what the server wrote, with the picture of the app', async () => {
    const phone = { showNotification: vi.fn(() => Promise.resolve()) }
    await showNotification(phone, { web_push: 8030, notification: SHOWN })
    expect(phone.showNotification).toHaveBeenCalledWith('Lucas te suit', {
      lang: 'fr',
      tag: 'follower-Lucas',
      icon: '/icon-192.png',
      badge: '/icon-notification.png',
      data: '/app/members/Lucas',
    })
  })

  it.each([
    null,
    'text',
    {},
    { notification: null },
    { notification: { ...SHOWN, title: 1 } },
    { notification: { ...SHOWN, navigate: 'nowhere' } },
  ])('leaves %j to the phone', async (message) => {
    const phone = { showNotification: vi.fn(() => Promise.resolve()) }
    await showNotification(phone, message)
    expect(phone.showNotification).not.toHaveBeenCalled()
  })
})

describe('countNew', () => {
  it('reads the number that the server sends with a notification', () => {
    expect(countNew({ web_push: 8030, app_badge: 3, notification: SHOWN })).toBe(3)
  })

  it.each([null, 'text', {}, { app_badge: '3' }, { app_badge: null }])(
    'finds no number in %j',
    (message) => {
      expect(countNew(message)).toBeNull()
    },
  )
})

describe('showCountOnIcon', () => {
  it('writes the number on the icon', async () => {
    const setAppBadge = vi.fn(() => Promise.resolve())
    await showCountOnIcon({ setAppBadge }, 3)
    expect(setAppBadge).toHaveBeenCalledExactlyOnceWith(3)
  })

  it('leaves the icon alone when the server sent no number', async () => {
    const setAppBadge = vi.fn(() => Promise.resolve())
    await showCountOnIcon({ setAppBadge }, null)
    expect(setAppBadge).not.toHaveBeenCalled()
  })

  it('does without a phone that shows no number, or refuses it', async () => {
    const setAppBadge = vi.fn(() => Promise.reject(new DOMException('no', 'NotAllowedError')))
    await expect(showCountOnIcon({}, 3)).resolves.toBeUndefined()
    await expect(showCountOnIcon({ setAppBadge }, 3)).resolves.toBeUndefined()
  })
})

describe('openNotification', () => {
  it('goes to the page in the app that is already open', async () => {
    const app = { focus: vi.fn(() => Promise.resolve()), postMessage: vi.fn() }
    const phone = { matchAll: () => Promise.resolve([app]), openWindow: vi.fn() }
    await openNotification(phone, '/app/members/Lucas')
    expect(app.focus).toHaveBeenCalledOnce()
    expect(app.postMessage).toHaveBeenCalledWith({ visit: '/app/members/Lucas' })
    expect(phone.openWindow).not.toHaveBeenCalled()
  })

  it('opens the app when it is closed', async () => {
    const phone = {
      matchAll: () => Promise.resolve([]),
      openWindow: vi.fn(() => Promise.resolve(null)),
    }
    await openNotification(phone, '/app/members/Lucas')
    expect(phone.openWindow).toHaveBeenCalledWith('/app/members/Lucas')
  })
})

function openApp(shownPath = '/app/collection') {
  const worker = new EventTarget()
  const app = { shownPath: () => shownPath, visit: vi.fn(), readAgain: vi.fn() }
  visitFromNotifications(worker, app)
  const receive = (data: unknown) => worker.dispatchEvent(new MessageEvent('message', { data }))
  return { ...app, receive }
}

describe('visitFromNotifications', () => {
  afterEach(() => {
    vi.useRealTimers()
  })

  it('visits the page that a notification asks for, and no other message', () => {
    const { visit, readAgain, receive } = openApp()
    receive({ visit: '/app/members/Lucas' })
    receive('something else')
    receive({ visit: 1 })
    expect(visit.mock.calls).toEqual([['/app/members/Lucas']])
    expect(readAgain).not.toHaveBeenCalled()
  })

  it('reads again the page that is already open, instead of opening it twice', () => {
    const { visit, readAgain, receive } = openApp('/app/members/Lucas')
    receive({ visit: '/app/members/Lucas' })
    expect(readAgain).toHaveBeenCalledOnce()
    expect(visit).not.toHaveBeenCalled()
  })

  it('makes the page read the server again, because something happened there', () => {
    vi.useFakeTimers({ now: Date.now() + 1000 })
    const readingOfNow = { state: { dataUpdatedAt: Date.now() } }
    expect(freshness(readingOfNow)).toBeGreaterThan(0)
    openApp().receive({ visit: '/app/activity' })
    expect(freshness(readingOfNow)).toBe(0)
  })

  it('does without a browser that keeps no app', () => {
    const app = { shownPath: () => '/app', visit: vi.fn(), readAgain: vi.fn() }
    expect(() => visitFromNotifications(undefined, app)).not.toThrow()
  })
})
