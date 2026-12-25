import { afterEach, describe, expect, it } from 'vitest'
import { PATHS } from '@/shared/paths'
import { isRestingPage } from './restingPage'

describe('isRestingPage', () => {
  afterEach(() => {
    document.body.replaceChildren()
  })

  it.each([PATHS.collection, PATHS.activity, PATHS.friends, PATHS.profile])(
    'can open %s again without losing anything',
    (pathname) => {
      expect(isRestingPage(pathname, document)).toBe(true)
    },
  )

  it.each([PATHS.scan, PATHS.code, PATHS.feedback, PATHS.editProfile])(
    'leaves alone %s, where the member may have started something',
    (pathname) => {
      expect(isRestingPage(pathname, document)).toBe(false)
    },
  )

  it('leaves alone a page with an open panel', () => {
    const panel = document.createElement('dialog')
    document.body.append(panel)
    expect(isRestingPage(PATHS.profile, document)).toBe(true)
    panel.setAttribute('open', '')
    expect(isRestingPage(PATHS.profile, document)).toBe(false)
  })
})
