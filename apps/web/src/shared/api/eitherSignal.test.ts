import { describe, expect, it } from 'vitest'
import { eitherSignal } from './eitherSignal'

describe('eitherSignal', () => {
  it('waits as long as none of them stops', () => {
    const { signal } = new AbortController()
    expect(eitherSignal(signal, signal).aborted).toBe(false)
  })

  it.each([0, 1])('stops with the one that stops, for its reason', (place) => {
    const controllers = [new AbortController(), new AbortController()] as const
    const signal = eitherSignal(controllers[0].signal, controllers[1].signal)
    controllers[place]?.abort('enough')
    expect(signal).toMatchObject({ aborted: true, reason: 'enough' })
  })

  it('is stopped from the start when one of them already is', () => {
    const signal = eitherSignal(new AbortController().signal, AbortSignal.abort('too late'))
    expect(signal).toMatchObject({ aborted: true, reason: 'too late' })
  })
})
