import { NavigationType } from 'react-router'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { moveBetween, moveScreens, playMove } from './screenMoves'

type Listener = Parameters<Parameters<typeof moveScreens>[0]['subscribe']>[0]

const OPTIONS = { deletedFetchers: [], newErrors: null, flushSync: false }

const at = (pathname: string, historyAction = NavigationType.Push, initialized = true) =>
  ({
    initialized,
    location: { pathname, search: '', hash: '', key: pathname, state: null },
    historyAction,
  }) as Parameters<Listener>[0]

function routerAt(pathname: string, initialized: boolean) {
  const listeners: Listener[] = []
  const router = {
    state: at(pathname, NavigationType.Pop, initialized),
    subscribe: (added: Listener) => {
      listeners.push(added)
      return () => undefined
    },
  }
  return {
    router,
    go: (state: Parameters<Listener>[0]) => {
      router.state = state
      for (const listener of listeners) listener(state, OPTIONS)
    },
  }
}

function follow(pathname: string, initialized = true) {
  const { router, go } = routerAt(pathname, initialized)
  const moves: string[] = []
  const seen = vi.fn<Listener>()
  const moving = moveScreens(router, (move, show) => {
    moves.push(move)
    show()
  })
  moving.subscribe(seen)
  return { moves, seen, go, moving }
}

const swipe = () =>
  window.dispatchEvent(Object.assign(new Event('popstate'), { hasUAVisualTransition: true }))

describe('moveBetween', () => {
  it.each([
    ['/app/collection', '/app/profile', NavigationType.Push, 'tab'],
    ['/app/activity', '/app/friends', NavigationType.Push, 'forward'],
    ['/app/series', '/app/breweries', NavigationType.Push, 'forward'],
    ['/app/breweries', '/app/map', NavigationType.Push, 'forward'],
    ['/app/wishes', '/app/series', NavigationType.Pop, 'back'],
    ['/app/series', '/app/series/full', NavigationType.Push, 'forward'],
    ['/app/collection', '/app/collection/12', NavigationType.Push, 'forward'],
    ['/app/collection/12', '/app/collection', NavigationType.Pop, 'back'],
    ['/app/settings', '/app/profile', NavigationType.Pop, 'back'],
    ['/app/profile', '/app/settings', NavigationType.Push, 'forward'],
    ['/app/collection', '/app/scan', NavigationType.Push, 'rise'],
    ['/app/scan', '/app/collection', NavigationType.Push, 'fall'],
    ['/app/friends', '/app/members/Lucas', NavigationType.Push, 'forward'],
    ['/app/collection/12', '/app/collection', NavigationType.Push, 'back'],
    ['/app/collection', '/app/collection/12', NavigationType.Pop, 'forward'],
  ] as const)('goes from %s to %s by %s as %s', (...[from, to, action, move]) => {
    expect(moveBetween(from, to, action)).toBe(move)
  })
})

describe('moveScreens', () => {
  beforeEach(() => {
    vi.useFakeTimers()
  })
  afterEach(() => {
    vi.useRealTimers()
  })

  it('moves from one screen to the next', () => {
    const { moves, seen, go } = follow('/app/collection')
    const next = at('/app/collection/12')
    go(next)
    expect(moves).toEqual(['forward'])
    expect(seen).toHaveBeenCalledExactlyOnceWith(next, OPTIONS)
  })

  it('shows the first screen without a move, even after a redirection', () => {
    const { moves, seen, go } = follow('/app', false)
    go(at('/app/collection', NavigationType.Replace))
    expect(moves).toEqual([])
    expect(seen).toHaveBeenCalledOnce()
    go(at('/app/profile'))
    expect(moves).toEqual(['tab'])
  })

  it('stays still when only the filters change', () => {
    const { moves, seen, go } = follow('/app/collection')
    go(at('/app/collection'))
    expect(moves).toEqual([])
    expect(seen).toHaveBeenCalledOnce()
  })

  it('leaves the swipe of the browser alone', () => {
    const { moves, seen, go } = follow('/app/collection/12')
    swipe()
    go(at('/app/collection', NavigationType.Pop))
    vi.runAllTimers()
    expect(moves).toEqual([])
    expect(seen).toHaveBeenCalledOnce()
    go(at('/app/profile'))
    expect(moves).toEqual(['tab'])
  })

  it('leaves the swipe alone for everyone who follows the router', () => {
    const { moves, go, moving } = follow('/app/collection/12')
    moving.subscribe(vi.fn())
    swipe()
    go(at('/app/collection', NavigationType.Pop))
    vi.runAllTimers()
    expect(moves).toEqual([])
  })

  it('leaves the swipe alone when the screen has something to load', () => {
    const { moves, go } = follow('/app/friends')
    swipe()
    go(at('/app/friends'))
    go(at('/app/members/Lucas', NavigationType.Pop))
    vi.runAllTimers()
    expect(moves).toEqual([])
  })

  it('names the page, so that React moves it whole', () => {
    follow('/app/collection')
    expect(document.documentElement.style.getPropertyValue('view-transition-name')).toBe('screen')
  })

  it('goes back once the browser has let go of its own event', () => {
    const { moves, seen, go } = follow('/app/collection/12')
    const last = at('/app/collection', NavigationType.Pop)
    go(last)
    expect(seen).not.toHaveBeenCalled()
    vi.runAllTimers()
    expect(moves).toEqual(['back'])
    expect(seen).toHaveBeenCalledExactlyOnceWith(last, OPTIONS)
  })

  it('never shows an older screen after a newer one', () => {
    const { seen, go } = follow('/app/collection/12')
    const last = at('/app/collection', NavigationType.Pop)
    const next = at('/app/profile')
    go(last)
    go(next)
    vi.runAllTimers()
    expect(seen.mock.calls.map(([state]) => state)).toEqual([last, next])
  })

  it('keeps showing the state of the router', () => {
    const { go, moving } = follow('/app/collection')
    go(at('/app/profile'))
    expect(moving.state.location.pathname).toBe('/app/profile')
  })
})

describe('playMove', () => {
  it('shows the screen', () => {
    const show = vi.fn()
    playMove('forward', show)
    expect(show).toHaveBeenCalledOnce()
  })
})
