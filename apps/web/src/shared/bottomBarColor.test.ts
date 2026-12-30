import { afterEach, describe, expect, it } from 'vitest'
import { giveBottomBarItsColor, isBottomBarBrown, paintBottomBarBrown } from './bottomBarColor'

describe('the color of the bottom bar', () => {
  afterEach(() => giveBottomBarItsColor())

  it('follows the theme until the admin tries the brown one', () => {
    expect(isBottomBarBrown()).toBe(false)
    expect(document.documentElement).not.toHaveAttribute('data-bottom-bar')
  })

  it('shows and keeps the brown bar', () => {
    paintBottomBarBrown()
    expect(isBottomBarBrown()).toBe(true)
    expect(document.documentElement).toHaveAttribute('data-bottom-bar', 'brown')
    expect(localStorage.getItem('bottom-bar')).toBe('brown')
  })

  it('goes back to the color of the theme', () => {
    paintBottomBarBrown()
    giveBottomBarItsColor()
    expect(document.documentElement).not.toHaveAttribute('data-bottom-bar')
    expect(localStorage.getItem('bottom-bar')).toBeNull()
  })
})
