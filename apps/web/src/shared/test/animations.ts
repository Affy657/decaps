import { createEvent, fireEvent } from '@testing-library/react'

const fire = (element: Element, name: string) =>
  fireEvent(element, createEvent(name, element, { bubbles: true }))

export const endAnimation = (element: Element) => fire(element, 'webkitAnimationEnd')

export const repeatAnimation = (element: Element) => fire(element, 'webkitAnimationIteration')
