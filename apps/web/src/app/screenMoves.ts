import { addTransitionType, startTransition } from 'react'
import { NavigationType, type createBrowserRouter } from 'react-router'
import { PATHS } from '@/shared/paths'

type Router = Pick<ReturnType<typeof createBrowserRouter>, 'state' | 'subscribe'>
type Move = 'tab' | 'forward' | 'back' | 'rise' | 'fall'

const TABS = new Set<string>([PATHS.collection, PATHS.activity, PATHS.friends, PATHS.profile])

export function moveBetween(from: string, to: string, action: NavigationType): Move {
  if (to === PATHS.scan) return 'rise'
  if (from === PATHS.scan) return 'fall'
  if (TABS.has(from) && TABS.has(to)) return 'tab'
  if (from.startsWith(`${to}/`)) return 'back'
  if (to.startsWith(`${from}/`)) return 'forward'
  return action === NavigationType.Pop ? 'back' : 'forward'
}

export function playMove(move: Move, show: () => void): void {
  startTransition(() => {
    addTransitionType(move)
    show()
  })
}

function showInOrder() {
  let showWaiting: (() => void) | null = null
  const showNow = () => {
    const show = showWaiting
    showWaiting = null
    show?.()
  }
  return {
    now: (show: () => void) => {
      showNow()
      show()
    },
    afterEvent: (show: () => void) => {
      showNow()
      showWaiting = show
      window.setTimeout(showNow)
    },
  }
}

export function moveScreens<Moved extends Router>(router: Moved, play: typeof playMove): Moved {
  let isSwiped = false
  window.addEventListener(
    'popstate',
    ({ hasUAVisualTransition }) => {
      isSwiped = hasUAVisualTransition
    },
    { capture: true },
  )
  document.documentElement.style.setProperty('view-transition-name', 'screen')

  const subscribe: Router['subscribe'] = (listener) => {
    let { pathname: shown } = router.state.location
    let isStarted = router.state.initialized
    const inOrder = showInOrder()
    return router.subscribe((state, options) => {
      const from = shown
      shown = state.location.pathname
      const to = shown
      const isReturn = state.historyAction === NavigationType.Pop
      const isFirst = !isStarted
      isStarted = state.initialized
      const isStill = isFirst || from === to || (isReturn && isSwiped)
      const show = () => listener(state, options)
      const move = () => play(moveBetween(from, to, state.historyAction), show)
      if (isStill) inOrder.now(show)
      else if (isReturn) inOrder.afterEvent(move)
      else inOrder.now(move)
    })
  }

  return Object.create(router, { subscribe: { value: subscribe } })
}
