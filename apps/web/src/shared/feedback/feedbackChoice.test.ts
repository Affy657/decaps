import { afterEach, describe, expect, it, vi } from 'vitest'
import { chooseFeedback, FEEDBACKS, isFeedbackOn } from './feedbackChoice'

describe('the choice of sounds and vibrations', () => {
  afterEach(() => {
    vi.restoreAllMocks()
    vi.resetModules()
    FEEDBACKS.forEach((feedback) => chooseFeedback(feedback, true))
  })

  it.each(FEEDBACKS)('leaves the %s on until the member turns them off', (feedback) => {
    expect(isFeedbackOn(feedback)).toBe(true)
    chooseFeedback(feedback, false)
    expect(isFeedbackOn(feedback)).toBe(false)
    chooseFeedback(feedback, true)
    expect(isFeedbackOn(feedback)).toBe(true)
  })

  it('turns off the sounds without the vibrations', () => {
    chooseFeedback('sounds', false)
    expect(isFeedbackOn('vibrations')).toBe(true)
  })

  it('remembers the choice at the next opening', async () => {
    chooseFeedback('sounds', false)
    vi.resetModules()
    const nextOpening = await import('./feedbackChoice')
    expect(nextOpening.isFeedbackOn('sounds')).toBe(false)
    expect(nextOpening.isFeedbackOn('vibrations')).toBe(true)
  })

  it('still changes on a phone that refuses to keep the choice', () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new DOMException('Refused', 'SecurityError')
    })
    chooseFeedback('sounds', false)
    expect(isFeedbackOn('sounds')).toBe(false)
  })
})
