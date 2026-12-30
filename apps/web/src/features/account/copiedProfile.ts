import type { BadgeColor, MemberLanguage, Profile } from '@/shared/api/client'
import { codeOf, isFlag, isText, objectOf, orNull } from '@/shared/guards'

const isBadgeColor = codeOf<BadgeColor>({
  black: true,
  blonde: true,
  amber: true,
  red: true,
  brown: true,
  green: true,
})

export const isProfile = objectOf<Profile>({
  username: isText,
  badgeColor: isBadgeColor,
  photo: orNull(isText),
  description: isText,
  language: codeOf<MemberLanguage>({ french: true, english: true }),
  memberSince: isText,
  inWorldLeaderboard: isFlag,
  additionsBlocked: isFlag,
  additionsBlockedUntil: orNull(isText),
  deletionAt: orNull(isText),
  isAdmin: isFlag,
})
