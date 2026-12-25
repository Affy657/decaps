import { focusOnMount } from './focusOnMount'

export function arriveAtTop(title: HTMLElement | null): void {
  if (title !== null) document.documentElement.scrollTop = 0
  focusOnMount(title)
}
