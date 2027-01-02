import { describe, expect, it } from 'vitest'
import { problemText } from '@/shared/api/problem'
import { loadTexts } from '@/shared/i18n/texts'
import { NotificationsBlocked } from './deviceNotifications'
import { PasskeyFailure } from './passkeyFailure'
import { UnreadablePhoto } from './squarePhoto'

const texts = await loadTexts('fr')

describe('the errors of the account', () => {
  it.each<[Error, string]>([
    [new UnreadablePhoto(), texts.errors.invalidPhoto],
    [new NotificationsBlocked(), texts.notifications.blocked],
    [new PasskeyFailure('alreadyHere'), texts.passkeys.problems.alreadyHere],
  ])('are told in their own words: %s', (error, text) => {
    expect(problemText(error, texts)).toBe(text)
  })
})
