export const API_ERROR_CODES = ['unexpected', 'invalidGtin', 'unknownGtin'] as const
export type ApiErrorCode = (typeof API_ERROR_CODES)[number]

export class ApiError extends Error {
  readonly status: number
  readonly code: ApiErrorCode | null

  constructor(status: number, code: ApiErrorCode | null = null) {
    super(`Unexpected response ${status}`)
    this.name = 'ApiError'
    this.status = status
    this.code = code
  }
}

function isApiErrorCode(value: unknown): value is ApiErrorCode {
  return API_ERROR_CODES.some((code) => code === value)
}

export function errorCodeOf(body: unknown): ApiErrorCode | null {
  if (typeof body !== 'object' || body === null || !('code' in body)) return null
  return isApiErrorCode(body.code) ? body.code : null
}
