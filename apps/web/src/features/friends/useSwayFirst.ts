import { useRef, type MouseEvent } from 'react'
import { useNavigate } from 'react-router'
import { opensElsewhere } from '@/shared/opensElsewhere'

export function useSwayFirst(path: string) {
  const navigate = useNavigate()
  const isOpeningRef = useRef(false)

  const swayFirst = (event: MouseEvent) => {
    if (opensElsewhere(event)) return
    event.preventDefault()
    isOpeningRef.current = true
  }

  const openOnceStill = () => {
    if (!isOpeningRef.current) return
    isOpeningRef.current = false
    void navigate(path)
  }

  return { swayFirst, openOnceStill }
}
