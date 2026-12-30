import { describe, expect, it } from 'vitest'
import type { paths } from './generated/schema'
import { photoCacheOf } from './phoneCaches'

const routes = {
  catalog: '/photos/{photo}/{size}',
  profile: '/profile-photos/{profilePhoto}',
  logo: '/breweries/{brewery}/logos/{logo}',
  own: '/me/collection/{beer}/formats/{format}/photo',
  can: '/me/extras/{extra}/photo',
} satisfies Record<string, keyof paths>

const addressOf = (route: string) => `/api${route.replaceAll(/\{\w+\}/g, 'something')}`
const cacheOf = (address: string) => photoCacheOf(new URL(address, 'https://decaps.test'))

describe('the photos that the phone keeps', () => {
  it('keeps the photos of the catalog for everyone', () => {
    expect(cacheOf(addressOf(routes.catalog))).toBe('catalog-photos')
  })

  it('keeps the photos of the members apart, to erase them with the account', () => {
    expect(cacheOf(addressOf(routes.profile))).toBe('member-photos')
    expect(cacheOf(addressOf(routes.logo))).toBe('member-photos')
    expect(cacheOf(`${addressOf(routes.own)}?version=0a1b`)).toBe('member-photos')
    expect(cacheOf(`${addressOf(routes.can)}?version=0a1b`)).toBe('member-photos')
  })

  it.each([
    addressOf(routes.own),
    addressOf(routes.can),
    '/api/me/collection',
    '/api/admin/additions/0a1b/photo',
    '/photos/0a1b/list',
    '/api/photos',
  ])('leaves %s to the network', (address) => {
    expect(cacheOf(address)).toBeNull()
  })
})
