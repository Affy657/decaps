import { expect, it } from 'vitest'
import { leaveFor } from './leaveFor'

it('sends the browser to the address', () => {
  leaveFor('#left')
  expect(window.location.hash).toBe('#left')
})
