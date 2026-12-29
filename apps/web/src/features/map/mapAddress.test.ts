import { describe, expect, it } from 'vitest'
import { readSelection, readView, withSelection, withView } from './mapAddress'

const at = (written: string) => new URLSearchParams(written)

describe('the address of the map', () => {
  it('keeps where I was and what I chose', () => {
    const view = { x: 20_000.4, y: 14_000, scale: 0.12344 }
    const written = withSelection(withView(at(''), view), { kind: 'country', id: 'be' })
    expect(readView(written)).toEqual({ x: 20_000, y: 14_000, scale: 0.1234 })
    expect(readSelection(written)).toEqual({ kind: 'country', id: 'be' })
  })

  it('holds one choice at a time', () => {
    const chosen = withSelection(at('country=be'), { kind: 'brewery', id: 'fable' })
    expect(chosen.toString()).toBe('brewery=fable')
    expect(withSelection(chosen, null).toString()).toBe('')
  })

  it.each(['', 'view=', 'view=1,2', 'view=1,2,0.0', 'view=a,b,0.1', 'view=1,2,9.5'])(
    'starts afresh from %s',
    (written) => {
      expect(readView(at(written))).toBeNull()
      expect(readSelection(at(written))).toBeNull()
    },
  )
})
