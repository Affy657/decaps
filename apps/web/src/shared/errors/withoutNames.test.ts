import { describe, expect, it } from 'vitest'
import { withoutName } from './withoutNames'

describe('withoutName', () => {
  it.each([
    ['https://decaps.example/camille', 'https://decaps.example/someone'],
    ['/camille', '/someone'],
    ['/camille/', '/someone'],
    ['/camille?invitation=a-code', '/someone'],
    ['https://decaps.example/camille/?invitation=a-code#top', 'https://decaps.example/someone'],
    ['/app/members/camille', '/app/members/someone'],
    ['/app/admin/members/camille', '/app/admin/members/someone'],
    ['/api/members/camille/reports', '/api/members/someone/reports'],
    ['/api/me/following/camille', '/api/me/following/someone'],
    ['/api/profiles/camille', '/api/profiles/someone'],
  ])('hides the member in %s', (address, hidden) => {
    expect(withoutName(address)).toBe(hidden)
  })

  it.each([
    ['/?invitation=a-code', '/?invitation=hidden'],
    ['/?theme=dark&invitation=a-code#top', '/?theme=dark&invitation=hidden#top'],
    ['https://decaps.example/?invitation=a-code', 'https://decaps.example/?invitation=hidden'],
    ['/app/beers/pipeau?invitation=a-code', '/app/beers/pipeau?invitation=hidden'],
  ])('hides the invitation in %s', (address, hidden) => {
    expect(withoutName(address)).toBe(hidden)
  })

  it.each([
    '/',
    '/app',
    '/app?from=home',
    '/?theme=dark',
    '/app/',
    '/privacy',
    '/legal/',
    '/app/friends/following',
    '/app/collection/pipeau',
  ])('keeps %s', (address) => {
    expect(withoutName(address)).toBe(address)
  })
})
