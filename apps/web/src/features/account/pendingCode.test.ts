import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { forgetPendingCode, keepPendingCode, readPendingCode } from './pendingCode'

describe('the code the person is waiting for', () => {
  beforeEach(() => {
    vi.useFakeTimers({ now: new Date('2026-12-24T20:00:00Z') })
  })

  afterEach(() => {
    vi.useRealTimers()
    localStorage.clear()
  })

  it('survives a closed app for as long as the code is valid', () => {
    const pending = keepPendingCode({
      email: 'prenom@exemple.fr',
      membersOnly: false,
      isInvited: true,
      screenKey: 'key',
    })
    vi.advanceTimersByTime(600_000)
    expect(readPendingCode()).toEqual(pending)
    vi.advanceTimersByTime(1)
    expect(readPendingCode()).toBeNull()
    expect(localStorage).toHaveLength(0)
  })

  it('goes away once it is used', () => {
    keepPendingCode({
      email: 'prenom@exemple.fr',
      membersOnly: false,
      isInvited: true,
      screenKey: 'key',
    })
    forgetPendingCode()
    expect(readPendingCode()).toBeNull()
  })

  it('is still there after an update of the app', () => {
    const email = 'prenom@exemple.fr'
    localStorage.setItem('pending-code', JSON.stringify({ email, sentAt: Date.now() }))
    expect(readPendingCode()).toEqual({
      email,
      sentAt: Date.now(),
      membersOnly: false,
      isInvited: false,
      screenKey: null,
    })
  })

  it.each(['', '{', '"text"', '{}', '{"email":1,"sentAt":2}'])('ignores %s', (kept) => {
    localStorage.setItem('pending-code', kept)
    expect(readPendingCode()).toBeNull()
  })
})
