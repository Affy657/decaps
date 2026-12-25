import { forget, keep, readKept } from '../storage'

export const FEEDBACKS = ['sounds', 'vibrations'] as const
export type Feedback = (typeof FEEDBACKS)[number]

const TURNED_OFF = 'off'

const chosen = new Map<Feedback, boolean>()

export function isFeedbackOn(feedback: Feedback): boolean {
  return chosen.get(feedback) ?? readKept(feedback) !== TURNED_OFF
}

export function chooseFeedback(feedback: Feedback, isOn: boolean): void {
  chosen.set(feedback, isOn)
  if (isOn) forget(feedback)
  else keep(feedback, TURNED_OFF)
}
