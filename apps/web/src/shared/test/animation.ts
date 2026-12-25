import { createEvent, fireEvent } from '@testing-library/react'
import { vi } from 'vitest'

export function animationsLast(animationDuration: string) {
  return vi
    .spyOn(window, 'getComputedStyle')
    .mockReturnValue(Object.assign(document.createElement('i').style, { animationDuration }))
}

export function startAnimation(element: Element): void {
  for (const name of ['animationstart', 'webkitAnimationStart']) {
    fireEvent(element, createEvent(name, element, { bubbles: true }))
  }
}
