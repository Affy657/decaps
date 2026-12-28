import { createEvent, fireEvent } from '@testing-library/react'
import { vi } from 'vitest'

export function animationsLast(animationDuration: string) {
  return vi
    .spyOn(window, 'getComputedStyle')
    .mockReturnValue(Object.assign(document.createElement('i').style, { animationDuration }))
}

function fireBoth(element: Element, names: readonly string[]): void {
  for (const name of names) fireEvent(element, createEvent(name, element, { bubbles: true }))
}

export const startAnimation = (element: Element): void =>
  fireBoth(element, ['animationstart', 'webkitAnimationStart'])

export const endAnimation = (element: Element): void =>
  fireBoth(element, ['animationend', 'webkitAnimationEnd'])
