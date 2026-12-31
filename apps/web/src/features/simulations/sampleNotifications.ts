import type { NotificationKind, ReceivedNotification } from '@/shared/api/client'
import { CATALOG_BEER, INES, LONG_NAME, LONG_USERNAME } from './sampleBeers'
import { daysFromNow } from './daysFromNow'
import { LUCAS } from './sampleFriends'

const MINUTES_A_DAY = 24 * 60
const MOST_KEPT = 100
const KINDS: readonly NotificationKind[] = [
  'beerTasted',
  'beerReceived',
  'newFollower',
  'additionApproved',
  'cheerReceived',
  'photoApproved',
  'changeApproved',
]
const NEW_ONES = 3
const TO_FIND_EVERY = 5

const senderOf = (kind: NotificationKind, place: number): ReceivedNotification['sender'] => {
  if (kind.endsWith('Approved')) return null
  const { username, badgeColor, tier, photo } = place % 2 === 0 ? LUCAS : INES
  return { username, badgeColor, tier, photo }
}

export const received = (
  kind: NotificationKind,
  place: number,
  daysAgo: number,
): ReceivedNotification => ({
  id: `notification-${place}`,
  kind,
  sender: senderOf(kind, place),
  beer:
    kind === 'newFollower'
      ? null
      : {
          id: CATALOG_BEER.id,
          name: CATALOG_BEER.name,
          isToFind: false,
          color: CATALOG_BEER.color,
          format: 'bottle33',
          catalogPhoto: null,
        },
  receivedAt: daysFromNow(-daysAgo),
  isNew: place < NEW_ONES,
  earnedExperience: kind.endsWith('Approved') ? 5 : 0,
})

export const EVERY_NOTIFICATION: ReceivedNotification[] = KINDS.map((kind, place) =>
  received(kind, place, (5 / MINUTES_A_DAY) * 9 ** place),
)

const hideBeer = ({ beer, ...notification }: ReceivedNotification): ReceivedNotification => ({
  ...notification,
  beer: beer && { ...beer, name: null },
})

export const UNCHECKED_NOTIFICATIONS: ReceivedNotification[] = EVERY_NOTIFICATION.map(hideBeer)

export const written = (kind: NotificationKind, place: number): ReceivedNotification => {
  const { sender, beer, ...notification } = received(kind, place, place / 4)
  return {
    ...notification,
    sender: sender && { ...sender, username: LONG_USERNAME },
    beer: beer && {
      ...beer,
      name: LONG_NAME,
      ...(place % TO_FIND_EVERY === 1 && { color: null, isToFind: true }),
    },
  }
}

export const MANY_NOTIFICATIONS: ReceivedNotification[] = Array.from(
  { length: MOST_KEPT },
  (_, place) => written(KINDS[place % KINDS.length] ?? 'newFollower', place),
)
