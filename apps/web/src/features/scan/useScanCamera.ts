import { useCallback, useRef } from 'react'
import { isCameraAsleep, onCameraLost, openBackCamera, stopCamera } from '@/shared/camera'
import { useLight } from '@/shared/useLight'
import { rememberAccess } from './cameraAccess'
import type { Engine } from './detector'

const PICTURE_SIZES: Record<Engine, { readonly width: number; readonly height: number }> = {
  native: { width: 1280, height: 720 },
  zxing: { width: 1920, height: 1080 },
}

type Filming = {
  readonly engine: Engine
  readonly isStillWanted: () => boolean
  readonly onLost: () => void
}

export function useScanCamera(isScanning: boolean) {
  const videoRef = useRef<HTMLVideoElement>(null)
  const streamRef = useRef<MediaStream | null>(null)
  const { light, connect: connectLight, toggle: toggleLight } = useLight(isScanning)

  const isOpen = useCallback(
    () => streamRef.current !== null && !isCameraAsleep(streamRef.current),
    [],
  )

  const release = useCallback(() => {
    stopCamera(streamRef.current)
    streamRef.current = null
  }, [])

  const film = useCallback(
    async ({ engine, isStillWanted, onLost }: Filming): Promise<void> => {
      const stream = await openBackCamera(PICTURE_SIZES[engine])
      if (!isStillWanted()) {
        stopCamera(stream)
        return
      }
      rememberAccess()
      streamRef.current = stream
      connectLight(stream)
      onCameraLost(stream, () => {
        if (stream === streamRef.current) onLost()
      })
      const video = videoRef.current
      if (video === null) throw new Error('The video element is not mounted.')
      video.srcObject = stream
      await video.play()
    },
    [connectLight],
  )

  return { videoRef, light, toggleLight, isOpen, film, release }
}
