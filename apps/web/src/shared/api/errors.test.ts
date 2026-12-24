import { describe, expect, it } from 'vitest'
import { errorCodeOf } from './errors'

describe('errorCodeOf', () => {
  it('reads the code of an API error', () => {
    expect(errorCodeOf({ status: 404, code: 'unknownGtin' })).toBe('unknownGtin')
  })

  it.each([undefined, null, '', '<html></html>', {}, { code: 'fromTheFuture' }, { code: 12 }])(
    'finds no code in %j',
    (body) => {
      expect(errorCodeOf(body)).toBeNull()
    },
  )
})
