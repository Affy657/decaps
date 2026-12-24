import { afterEach, describe, expect, it, vi } from 'vitest'
import { forget, keep, readKept } from './storage'

const refuse = () => {
  throw new DOMException('Refused', 'SecurityError')
}

describe('storage', () => {
  afterEach(() => {
    vi.restoreAllMocks()
    localStorage.clear()
  })

  it('keeps a value until it is forgotten', () => {
    keep('invitation', 'code')
    expect(readKept('invitation')).toBe('code')
    forget('invitation')
    expect(readKept('invitation')).toBeNull()
  })

  it('goes on without a memory when the phone refuses it', () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(refuse)
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(refuse)
    vi.spyOn(Storage.prototype, 'removeItem').mockImplementation(refuse)
    expect(() => keep('invitation', 'code')).not.toThrow()
    expect(readKept('invitation')).toBeNull()
    expect(() => forget('invitation')).not.toThrow()
  })
})
