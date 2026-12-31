import { currentSimulation } from './simulation/simulation'

declare global {
  interface MediaTrackConstraintSet {
    focusMode?: 'continuous'
    torch?: boolean
  }
  interface MediaTrackCapabilities {
    torch?: boolean
  }
}

type PictureSize = {
  readonly width: number
  readonly height: number
}

const SHARP: MediaTrackConstraintSet = { focusMode: 'continuous' }

export async function openBackCamera({ width, height }: PictureSize): Promise<MediaStream> {
  const problem = currentSimulation()?.simulation.cameraProblem
  if (problem !== undefined) throw new DOMException('A simulated camera problem.', problem)
  const stream = await navigator.mediaDevices.getUserMedia({
    audio: false,
    video: {
      facingMode: { ideal: 'environment' },
      width: { ideal: width },
      height: { ideal: height },
    },
  })
  const [track] = stream.getVideoTracks()
  await track?.applyConstraints({ advanced: [SHARP] }).catch(() => undefined)
  return stream
}

export function hasLight(stream: MediaStream): boolean {
  const [track] = stream.getVideoTracks()
  return track !== undefined && 'getCapabilities' in track && track.getCapabilities().torch === true
}

export async function switchLight(stream: MediaStream, isOn: boolean): Promise<void> {
  const [track] = stream.getVideoTracks()
  await track?.applyConstraints({ advanced: [{ torch: isOn }, SHARP] })
}

export function onCameraLost(stream: MediaStream, listener: () => void): void {
  const [track] = stream.getVideoTracks()
  track?.addEventListener('ended', listener, { once: true })
}

export const isCameraAsleep = (stream: MediaStream): boolean =>
  stream.getVideoTracks().some(({ muted, readyState }) => muted || readyState === 'ended')

export function stopCamera(stream: MediaStream | null): void {
  for (const track of stream?.getTracks() ?? []) track.stop()
}
