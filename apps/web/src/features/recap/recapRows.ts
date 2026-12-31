import type { Recap, ReceivedNotification } from '@/shared/api/client'

const SHOWN_GAINS = 3
const SHOWN_FRIENDS = 2

const experienceOf = (gains: readonly ReceivedNotification[]) =>
  gains.reduce((total, { earnedExperience }) => total + earnedExperience, 0)

export function rowsOf({ notifications }: Recap) {
  const gains = notifications.filter(({ sender }) => sender === null)
  const friends = notifications.filter(({ sender }) => sender !== null)
  const otherGains = gains.slice(SHOWN_GAINS)
  return {
    gains: gains.slice(0, SHOWN_GAINS),
    otherGains: otherGains.length,
    otherExperience: experienceOf(otherGains),
    friends: friends.slice(0, SHOWN_FRIENDS),
    otherFriends: friends.length - Math.min(friends.length, SHOWN_FRIENDS),
  }
}

export const latestOf = ({ notifications: [latest] }: Recap): string | null =>
  latest?.receivedAt ?? null
