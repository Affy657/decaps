import { useCallback, useEffect, useState } from 'react'
import { hasLight, switchLight } from '@/shared/camera'

export type Light = 'absent' | 'off' | 'on'

export function useLight(isScanning: boolean) {
  const [camera, setCamera] = useState<MediaStream | null>(null)
  const [isWanted, setIsWanted] = useState(false)

  const connect = useCallback(
    (stream: MediaStream) => setCamera(hasLight(stream) ? stream : null),
    [],
  )

  const toggle = useCallback(() => setIsWanted((wanted) => !wanted), [])

  useEffect(() => {
    if (camera === null || !isWanted || !isScanning) return undefined
    switchLight(camera, true).catch(() => setIsWanted(false))
    return () => {
      switchLight(camera, false).catch(() => undefined)
    }
  }, [camera, isWanted, isScanning])

  const lit: Light = isWanted ? 'on' : 'off'
  return { light: camera === null ? ('absent' as const) : lit, connect, toggle }
}
