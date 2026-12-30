const API_ERROR_CODES = [
  'unexpected',
  'invalidGtin',
  'invalidEmail',
  'tooManyCodes',
  'noMoreCodesForNow',
  'emailNotSent',
  'wrongCode',
  'expiredCode',
  'tooManyWrongCodes',
  'secondCheckNeeded',
  'adultsOnly',
  'invalidUsername',
  'usernameTaken',
  'signUpExpired',
  'notInvited',
  'addressExcluded',
  'accountSuspended',
  'invalidPhoto',
  'invalidBeerName',
  'unknownBeer',
  'tooManyAdditions',
  'tooManyCorrections',
  'unknownMember',
  'cannotFollowYourself',
  'cannotReportYourself',
  'cannotBlockYourself',
  'additionsBlocked',
  'beerToCheck',
  'onlyOneAlcoholFree',
  'invalidDescription',
  'invalidFavorites',
  'invalidFeedback',
  'tooManyFeedback',
  'breweryNameTaken',
  'breweryInUse',
  'beerInUse',
  'codeTaken',
  'notFromClaude',
  'factChangedSince',
  'recipientUnavailable',
  'tooManySentBeers',
  'tooManyCalls',
  'passkeyRefused',
  'unknownPasskey',
  'tooManyPasskeys',
] as const
export type ApiErrorCode = (typeof API_ERROR_CODES)[number]

export class TooLongError extends Error {
  constructor() {
    super('The server took too long to answer')
    this.name = 'TooLongError'
  }
}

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
  const knownCodes: readonly unknown[] = API_ERROR_CODES
  return knownCodes.includes(value)
}

export function errorCodeOf(body: unknown): ApiErrorCode | null {
  if (typeof body !== 'object' || body === null || !('code' in body)) return null
  return isApiErrorCode(body.code) ? body.code : null
}

const NOT_FOUND = 404

export const isMissing = (error: unknown): boolean =>
  error instanceof ApiError && error.status === NOT_FOUND
