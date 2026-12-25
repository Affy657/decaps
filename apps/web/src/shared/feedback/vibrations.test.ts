import { afterEach, describe, expect, it } from 'vitest'
import { removeVibrator, stubVibrator } from '../test/vibrator'
import { chooseFeedback } from './feedbackChoice'
import { canVibrate, vibrate } from './vibrations'

describe('the vibrations', () => {
  afterEach(() => {
    chooseFeedback('vibrations', true)
    removeVibrator()
  })

  it('moves the phone, harder for a cap that pops than for a tap', () => {
    const vibrator = stubVibrator()
    vibrate('tap')
    vibrate('pop')
    const [tap, pop] = vibrator.mock.calls.map(([pattern]) => Number(pattern))
    expect(pop).toBeGreaterThan(tap ?? Infinity)
  })

  it('stays still once the member turned the vibrations off', () => {
    const vibrator = stubVibrator()
    chooseFeedback('vibrations', false)
    vibrate('tap')
    expect(vibrator).not.toHaveBeenCalled()
  })

  it('waits for a first tap, which the browser requires', () => {
    const vibrator = stubVibrator()
    Object.defineProperty(navigator, 'userActivation', {
      configurable: true,
      value: { hasBeenActive: false },
    })
    vibrate('refused')
    expect(vibrator).not.toHaveBeenCalled()
    Reflect.deleteProperty(navigator, 'userActivation')
  })

  it('does nothing on a phone that cannot vibrate from a site', () => {
    expect(canVibrate()).toBe(false)
    expect(() => vibrate('tap')).not.toThrow()
    stubVibrator()
    expect(canVibrate()).toBe(true)
  })
})
