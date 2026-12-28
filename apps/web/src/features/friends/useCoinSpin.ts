import { useState, type AnimationEvent } from 'react'
import { useNavigate } from 'react-router'
import { playSound } from '@/shared/feedback/sounds'
import { vibrate } from '@/shared/feedback/vibrations'

export function useCoinSpin(path: string | null) {
  const navigate = useNavigate()
  const [isSpinning, setIsSpinning] = useState(false)

  const spin = () => {
    if (isSpinning) return
    vibrate('land')
    playSound('clink')
    setIsSpinning(true)
  }

  const settle = ({ target, currentTarget }: AnimationEvent) => {
    if (target !== currentTarget) return
    setIsSpinning(false)
    if (path !== null) void navigate(path)
  }

  return { isSpinning, spin, settle }
}
