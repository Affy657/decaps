import { useCallback, useEffect, useState } from 'react'
import { vibrate } from '@/shared/feedback/vibrations'
import { currentSimulation } from '@/shared/simulation/simulation'

const FULL_MS = 3400
const SIMULATED_AFTER_MS = 800

export function useOverflow() {
  const [isOverflowing, setIsOverflowing] = useState(false)

  const overflow = useCallback(() => {
    vibrate('pop')
    setIsOverflowing(true)
  }, [])

  useEffect(() => {
    if (!isOverflowing) return undefined
    const timer = setTimeout(() => setIsOverflowing(false), FULL_MS)
    return () => clearTimeout(timer)
  }, [isOverflowing])

  useEffect(() => {
    if (currentSimulation()?.simulation.isOverflowing !== true) return undefined
    const timer = setTimeout(overflow, SIMULATED_AFTER_MS)
    return () => clearTimeout(timer)
  }, [overflow])

  return { isOverflowing, overflow }
}
