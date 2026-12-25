import { useEffect } from 'react'
import { vibrate, type Vibration } from './vibrations'

export function useVibrationOnArrival(vibration: Vibration): void {
  useEffect(() => vibrate(vibration), [vibration])
}
