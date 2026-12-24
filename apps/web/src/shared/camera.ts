declare global {
  interface MediaTrackConstraintSet {
    focusMode?: 'continuous'
  }
}

type PictureSize = {
  readonly width: number
  readonly height: number
}

export async function openBackCamera({ width, height }: PictureSize): Promise<MediaStream> {
  const stream = await navigator.mediaDevices.getUserMedia({
    audio: false,
    video: {
      facingMode: { ideal: 'environment' },
      width: { ideal: width },
      height: { ideal: height },
    },
  })
  const [track] = stream.getVideoTracks()
  await track?.applyConstraints({ advanced: [{ focusMode: 'continuous' }] }).catch(() => undefined)
  return stream
}

export function stopCamera(stream: MediaStream | null): void {
  for (const track of stream?.getTracks() ?? []) track.stop()
}
