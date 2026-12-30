import { forget, keep } from './storage'

const KEPT_COLOR = 'bottom-bar'
const BROWN = 'brown'

export const isBottomBarBrown = () => document.documentElement.dataset.bottomBar === BROWN

export function paintBottomBar(isBrown: boolean): void {
  if (isBrown) {
    keep(KEPT_COLOR, BROWN)
    document.documentElement.dataset.bottomBar = BROWN
  } else {
    forget(KEPT_COLOR)
    delete document.documentElement.dataset.bottomBar
  }
}
