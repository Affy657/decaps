import { useEffect, useRef, useState } from 'react'
import { onCameraLost, openBackCamera, stopCamera } from '@/shared/camera'

const PICTURE_SIZE = { width: 1920, height: 1440 }

type CameraStatus = 'starting' | 'ready' | 'failed'

async function film(video: HTMLVideoElement | null, stream: MediaStream): Promise<void> {
  if (video === null) return
  video.srcObject = stream
  await video.play()
}

export function useBeerCamera() {
  const videoRef = useRef<HTMLVideoElement>(null)
  const [status, setStatus] = useState<CameraStatus>('starting')

  useEffect(() => {
    const visit = new AbortController()
    const opening = openBackCamera(PICTURE_SIZE)
    const release = () => void opening.then(stopCamera, () => undefined)
    const settle = (settled: CameraStatus) => {
      if (!visit.signal.aborted) setStatus(settled)
    }

    opening
      .then((stream) => {
        onCameraLost(stream, () => settle('failed'))
        return stream
      })
      .then((stream) => (visit.signal.aborted ? undefined : film(videoRef.current, stream)))
      .then(
        () => settle('ready'),
        () => {
          release()
          settle('failed')
        },
      )
    return () => {
      visit.abort()
      release()
    }
  }, [])

  return { videoRef, status }
}
