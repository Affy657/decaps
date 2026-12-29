import { describe, expect, it } from 'vitest'
import { photoCacheOf } from './phoneCaches'

const cacheOf = (address: string) => photoCacheOf(new URL(address, 'https://decaps.test'))

describe('the photos that the phone keeps', () => {
  it('keeps the photos of the catalog for everyone', () => {
    expect(cacheOf('/api/photos/0a1b/list')).toBe('catalog-photos')
  })

  it('keeps the photos of the members apart, to erase them with the account', () => {
    expect(cacheOf('/api/profile-photos/0a1b')).toBe('member-photos')
    expect(cacheOf('/api/me/collection/postiche/photo?version=0a1b')).toBe('member-photos')
  })

  it.each([
    '/api/me/collection/postiche/photo',
    '/api/me/collection',
    '/api/admin/additions/0a1b/photo',
    '/photos/0a1b/list',
    '/api/photos',
  ])('leaves %s to the network', (address) => {
    expect(cacheOf(address)).toBeNull()
  })
})
