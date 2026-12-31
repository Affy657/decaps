import { describe, expect, it } from 'vitest'
import world from './world.json?raw'

const LINE_THAT_GOES_NOWHERE = /l(?=[Mz])/

describe('the drawing of the world', () => {
  it('holds no line without a point, which the browsers refuse', () => {
    expect(world).not.toMatch(LINE_THAT_GOES_NOWHERE)
  })
})
