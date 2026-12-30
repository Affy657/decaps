import { noteChange } from '@/shared/api/freshness'

const APP_ICON = '/icon-192.png'
const STATUS_BAR_ICON = '/icon-notification.png'

type Written = {
  readonly title: string
  readonly lang: string
  readonly tag: string
  readonly navigate: string
}

type OpenApp = {
  readonly focus: () => Promise<unknown>
  readonly postMessage: (message: unknown) => void
}

type Phone = {
  readonly matchAll: (options: { readonly type: 'window' }) => Promise<readonly OpenApp[]>
  readonly openWindow: (path: string) => Promise<unknown>
}

const WRITTEN_FIELDS = ['title', 'lang', 'tag', 'navigate']

const fieldOf = (value: unknown, name: string): unknown =>
  typeof value === 'object' && value !== null ? Reflect.get(value, name) : undefined

const isWritten = (value: unknown): value is Written =>
  WRITTEN_FIELDS.every((name) => typeof fieldOf(value, name) === 'string')

export async function showNotification(
  phone: Pick<ServiceWorkerRegistration, 'showNotification'>,
  message: unknown,
): Promise<void> {
  const written = fieldOf(message, 'notification')
  if (!isWritten(written) || !URL.canParse(written.navigate)) return
  await phone.showNotification(written.title, {
    lang: written.lang,
    tag: written.tag,
    icon: APP_ICON,
    badge: STATUS_BAR_ICON,
    data: new URL(written.navigate).pathname,
  })
}

export function countNew(message: unknown): number | null {
  const count = fieldOf(message, 'app_badge')
  return typeof count === 'number' ? count : null
}

export type AppIcon = { readonly setAppBadge?: (count: number) => Promise<void> }

export async function showCountOnIcon(icon: AppIcon, count: number | null): Promise<void> {
  if (count === null) return
  try {
    await icon.setAppBadge?.(count)
  } catch {
    return
  }
}

export async function openNotification(phone: Phone, path: string): Promise<void> {
  const [app] = await phone.matchAll({ type: 'window' })
  if (app === undefined) {
    await phone.openWindow(path)
    return
  }
  // oxlint-disable-next-line unicorn/require-post-message-target-origin
  app.postMessage({ visit: path })
  await app.focus()
}

type VisitedApp = {
  readonly shownPath: () => string
  readonly visit: (path: string) => void
  readonly readAgain: () => void
}

export function visitFromNotifications(worker: EventTarget | undefined, app: VisitedApp): void {
  worker?.addEventListener('message', (event) => {
    const path = fieldOf(fieldOf(event, 'data'), 'visit')
    if (typeof path !== 'string') return
    noteChange()
    if (path === app.shownPath()) app.readAgain()
    else app.visit(path)
  })
}
