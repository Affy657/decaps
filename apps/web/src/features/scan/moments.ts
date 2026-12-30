import type { Moments } from '@/shared/feedback/useMoments'

const FALL_ENDS_AT = 0.7
const SLAP_ENDS_AT = 0.55

export const UNCAPPING: Moments = {
  steps: [
    { at: 0.23, vibration: 'shake' },
    { at: 0.29, vibration: 'shake' },
    { at: 0.35, vibration: 'shake' },
    { at: 0.39, sound: 'pschitt', vibration: 'pop' },
    { at: 0.8, sound: 'clink', vibration: 'land' },
  ],
  still: { sound: 'pschitt', vibration: 'pop' },
}

export const CAP_LANDING: Moments = {
  steps: [{ at: FALL_ENDS_AT, sound: 'clink', vibration: 'land' }],
  still: { sound: 'clink', vibration: 'land' },
}

export const BEER_LANDING: Moments = {
  steps: [{ at: SLAP_ENDS_AT, vibration: 'land' }],
}

export const LONE_BEER_LANDING: Moments = {
  ...BEER_LANDING,
  still: { vibration: 'land' },
}

export const LEVEL_LANDING: Moments = {
  steps: [{ at: SLAP_ENDS_AT, sound: 'pschitt', vibration: 'success' }],
  still: { sound: 'pschitt', vibration: 'success' },
}
