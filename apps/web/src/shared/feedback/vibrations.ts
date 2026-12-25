import { isFeedbackOn } from './feedbackChoice'

const VIBRATIONS = {
  tap: 12,
  like: [14, 60, 24],
  read: 60,
  shake: 18,
  pop: 55,
  land: 28,
  success: [18, 70, 32],
  removed: 40,
  refused: [40, 60, 40],
} satisfies Record<string, VibratePattern>

export type Vibration = keyof typeof VIBRATIONS

export const canVibrate = () => 'vibrate' in navigator

const isUntouched = () => 'userActivation' in navigator && !navigator.userActivation.hasBeenActive

export function vibrate(vibration: Vibration): void {
  if (!canVibrate() || isUntouched() || !isFeedbackOn('vibrations')) return
  navigator.vibrate(VIBRATIONS[vibration])
}
