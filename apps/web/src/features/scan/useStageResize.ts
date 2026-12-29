import { useEffect, useLayoutEffect, useRef } from 'react'

const RESIZE_MS = 420
const CAP_POPS_AT_MS = 1500
const LESS_MOTION = '(prefers-reduced-motion: reduce)'

export function useStageResize(step: string, waitsForCap: boolean) {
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
    if (stage === null || from === null || matchMedia(LESS_MOTION).matches) return undefined
    const resizing = stage.animate(
      { height: [`${from}px`, `${stage.offsetHeight}px`] },
      {
        id: step,
        duration: RESIZE_MS,
        delay: waitsForCap ? CAP_POPS_AT_MS : 0,
        easing: 'ease-in-out',
        fill: 'backwards',
      },
    )
    return () => resizing.cancel()
  }, [step, waitsForCap])

  return stageRef
}
