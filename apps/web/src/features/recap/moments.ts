import type { Moments } from '@/shared/feedback/useMoments'

const BUMP_PEAKS_AT = 0.4
const SLAP_ENDS_AT = 0.55

export const CAP_LEAVING: Moments = {
  steps: [{ at: 0, sound: 'pschitt', vibration: 'success' }],
  still: { sound: 'pschitt', vibration: 'success' },
}

export const TOTAL_REACHED: Moments = {
  steps: [{ at: BUMP_PEAKS_AT, sound: 'clink', vibration: 'land' }],
}

export const LEVEL_REACHED: Moments = {
  steps: [{ at: SLAP_ENDS_AT, sound: 'pschitt', vibration: 'success' }],
}
