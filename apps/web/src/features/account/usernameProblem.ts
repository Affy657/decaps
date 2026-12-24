import { ApiError, type ApiErrorCode } from '@/shared/api/errors'

const USERNAME_PROBLEMS: ReadonlySet<ApiErrorCode | null> = new Set([
  'invalidUsername',
  'usernameTaken',
])

export const isAboutUsername = (error: Error | null) =>
  error instanceof ApiError && USERNAME_PROBLEMS.has(error.code)
