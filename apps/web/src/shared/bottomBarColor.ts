import { forget, keep } from './storage'

const KEPT_COLOR = 'bottom-bar'
const BROWN = 'brown'

export const isBottomBarBrown = () => document.documentElement.dataset.bottomBar === BROWN

export function paintBottomBarBrown(): void {
  keep(KEPT_COLOR, BROWN)
  document.documentElement.dataset.bottomBar = BROWN
}

export function giveBottomBarItsColor(): void {
  forget(KEPT_COLOR)
  delete document.documentElement.dataset.bottomBar
}
