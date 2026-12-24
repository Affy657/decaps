import { PATHS } from '@/shared/paths'

export const memberPath = (username: string) => `${PATHS.members}/${encodeURIComponent(username)}`

export const memberAdditionsPath = (username: string) =>
  `${PATHS.memberAdditions}/${encodeURIComponent(username)}`
