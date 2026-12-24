import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { forgetSignUp, isSigningUp, keepSignUp } from './signUp'

describe('the sign-up', () => {
  beforeEach(() => {
    vi.useFakeTimers()
  })

  afterEach(() => {
    vi.useRealTimers()
    localStorage.clear()
  })

  it('lasts half an hour, like the one of the server', () => {
    expect(isSigningUp()).toBe(false)
    keepSignUp()
    vi.advanceTimersByTime(29 * 60_000)
    expect(isSigningUp()).toBe(true)
    vi.advanceTimersByTime(60_000)
    expect(isSigningUp()).toBe(false)
  })

  it('ends with the profile', () => {
    keepSignUp()
    forgetSignUp()
    expect(isSigningUp()).toBe(false)
  })
})
