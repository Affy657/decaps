import { afterEach, describe, expect, it } from 'vitest'
import { PATHS } from '@/shared/paths'
import { isRestingPage } from './restingPage'

const open = (pathname: string, scrollY = 0) =>
  isRestingPage({ location: { pathname }, document, scrollY })

describe('isRestingPage', () => {
  afterEach(() => {
    document.body.replaceChildren()
  })

  it.each([
    PATHS.collection,
    PATHS.series,
    PATHS.breweries,
    PATHS.map,
    PATHS.wishes,
    PATHS.activity,
    PATHS.friends,
    PATHS.worldLeaderboard,
    PATHS.profile,
  ])('can open %s again without losing anything', (pathname) => {
    expect(open(pathname)).toBe(true)
  })

  it.each([PATHS.scan, PATHS.code, PATHS.feedback, PATHS.editProfile])(
    'leaves alone %s, where the member may have started something',
    (pathname) => {
      expect(open(pathname)).toBe(false)
    },
  )

  it('leaves alone a list that the member has started to go through', () => {
    expect(open(PATHS.collection, 300)).toBe(false)
  })

  it('leaves alone a page with an open panel', () => {
    const panel = document.createElement('dialog')
    document.body.append(panel)
    expect(open(PATHS.profile)).toBe(true)
    panel.setAttribute('open', '')
    expect(open(PATHS.profile)).toBe(false)
  })
})
