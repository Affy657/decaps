import { hashKey, type QueryCache, type QueryKey } from '@tanstack/react-query'
import { NEW_NOTIFICATIONS_KEY } from '@/features/notifications/useReceivedNotifications'
import { PROFILE_KEY } from '@/shared/api/queryClient'
import { showCountOnIcon, type AppIcon } from './notifications'

type Versions = Pick<ServiceWorkerContainer, 'getRegistration'>

const NEW_NOTIFICATIONS = hashKey(NEW_NOTIFICATIONS_KEY)
const PROFILE = hashKey(PROFILE_KEY)

function countIn(queryKey: QueryKey, data: unknown): number | null {
  const answer = hashKey(queryKey)
  if (answer === PROFILE && data === null) return 0
  return answer === NEW_NOTIFICATIONS && typeof data === 'number' ? data : null
}

async function sweepNotifications(versions: Versions | undefined): Promise<void> {
  try {
    const registration = await versions?.getRegistration()
    const shown = (await registration?.getNotifications()) ?? []
    for (const notification of shown) notification.close()
  } catch {
    return
  }
}

export function keepCountOnIcon(
  answers: QueryCache,
  icon: AppIcon,
  versions: Versions | undefined,
): void {
  answers.subscribe((event) => {
    if (event.type !== 'updated' || event.action.type !== 'success') return
    const count = countIn(event.query.queryKey, event.action.data)
    if (count === null) return
    void showCountOnIcon(icon, count)
    if (count === 0) void sweepNotifications(versions)
  })
}
