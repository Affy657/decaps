import { useEffect } from 'react'
import { vibrate, type Vibration } from './vibrations'

export function useVibrationWhen(isReached: boolean, vibration: Vibration): void {
  useEffect(() => {
    if (isReached) vibrate(vibration)
  }, [isReached, vibration])
}
