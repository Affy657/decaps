import { describe, expect, it } from 'vitest'
import { ApiError } from './errors'
import { problemOf } from './problem'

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
