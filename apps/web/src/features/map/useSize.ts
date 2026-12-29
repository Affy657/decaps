import { useLayoutEffect, useRef, useState } from 'react'
import type { Size } from './view'

const USUAL_SIZE: Size = { width: 390, height: 470 }

export function useSize() {
  const ref = useRef<HTMLDivElement>(null)
  const [size, setSize] = useState(USUAL_SIZE)

  useLayoutEffect(() => {
    const element = ref.current
    if (element === null) return undefined
    const measure = () => {
      const { clientWidth: width, clientHeight: height } = element
      if (width > 0 && height > 0) setSize({ width, height })
    }
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(element)
    return () => observer.disconnect()
  }, [])

  return { ref, size }
}
