import type { ReceivedNotification } from '@/shared/api/client'
import { beerPath, memberPath, PATHS } from '@/shared/paths'

export function notifiedPath({ beer, sender }: ReceivedNotification): string {
  if (beer !== null) return beerPath(beer.id)
  return sender === null ? PATHS.notifications : memberPath(sender.username)
}
