import { describe, expect, it } from 'vitest'
import { ApiError } from './errors'
import { loadTexts } from '../i18n/texts'
import { problemOf, problemText, WordedError } from './problem'

const texts = await loadTexts('fr')

class Refused extends WordedError {
  textIn() {
    return 'Refused by the phone'
  }
}

describe('problemOf', () => {
  it('finds nothing wrong', () => {
    expect(problemOf(null, false)).toBeNull()
  })

  it('waits for the network before anything else', () => {
    expect(problemOf(new TypeError('Failed to fetch'), true)).toBe('offline')
  })

  it('keeps the code of the server', () => {
    expect(problemOf(new ApiError(400, 'invalidGtin'), false)).toBe('invalidGtin')
  })

  it.each([new ApiError(404), new TypeError('Failed to fetch')])(
    'says that the server is down for %s',
    (error) => {
      expect(problemOf(error, false)).toBe('serverDown')
    },
  )
})

describe('problemText', () => {
  it('says nothing when nothing is wrong', () => {
    expect(problemText(null, texts)).toBeUndefined()
  })

  it('says what the server refused', () => {
    expect(problemText(new ApiError(400, 'invalidGtin'), texts)).toBe(texts.errors.invalidGtin)
  })

  it('says that nothing answers', () => {
    expect(problemText(new TypeError('Failed to fetch'), texts)).toBe(texts.common.unreachable)
  })

  it('lets an error speak for itself', () => {
    expect(problemText(new Refused(), texts)).toBe('Refused by the phone')
  })
})
