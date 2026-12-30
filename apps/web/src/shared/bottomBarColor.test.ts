import { afterEach, describe, expect, it } from 'vitest'
import { isBottomBarBrown, paintBottomBar } from './bottomBarColor'

describe('the color of the bottom bar', () => {
  afterEach(() => paintBottomBar(false))

  it('follows the theme until the admin tries the brown one', () => {
    expect(isBottomBarBrown()).toBe(false)
    expect(document.documentElement).not.toHaveAttribute('data-bottom-bar')
  })

  it('shows and keeps the brown bar', () => {
    paintBottomBar(true)
    expect(isBottomBarBrown()).toBe(true)
    expect(document.documentElement).toHaveAttribute('data-bottom-bar', 'brown')
    expect(localStorage.getItem('bottom-bar')).toBe('brown')
  })

  it('goes back to the color of the theme', () => {
    paintBottomBar(true)
    paintBottomBar(false)
    expect(document.documentElement).not.toHaveAttribute('data-bottom-bar')
    expect(localStorage.getItem('bottom-bar')).toBeNull()
  })
})
