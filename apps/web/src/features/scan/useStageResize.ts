import { useEffect, useLayoutEffect, useRef } from 'react'
import { wantsLessMotion } from '@/shared/lessMotion'

const RESIZE_MS = 420

export function useStageResize(step: string) {
  const stageRef = useRef<HTMLDivElement>(null)
  const shownHeight = useRef<number | null>(null)

  useEffect(() => {
    const stage = stageRef.current
    if (stage === null) return undefined
    const observer = new ResizeObserver(() => {
      shownHeight.current = stage.offsetHeight
    })
    observer.observe(stage)
    return () => observer.disconnect()
  }, [])

  useLayoutEffect(() => {
    const stage = stageRef.current
    const from = shownHeight.current
    if (stage === null || from === null || wantsLessMotion()) return undefined
    const resizing = stage.animate(
      { height: [`${from}px`, `${stage.offsetHeight}px`] },
      {
        id: step,
        duration: RESIZE_MS,
        easing: 'ease-in-out',
      },
    )
    return () => resizing.cancel()
  }, [step])

  return stageRef
}
