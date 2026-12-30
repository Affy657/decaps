import { isFeedbackOn } from './feedbackChoice'
import { SOUND_SHAPES, type Sound } from './soundShapes'

const MS_PER_SECOND = 1000
const MARGIN = 0.1

let speaker: AudioContext | null = null
let silentAt = 0

function sleepOnceSilent(awake: AudioContext): void {
  if (awake.state !== 'running') return
  const remaining = silentAt - awake.currentTime
  if (remaining > 0) setTimeout(() => sleepOnceSilent(awake), (remaining + MARGIN) * MS_PER_SECOND)
  else awake.suspend().catch(() => undefined)
}

function wake(asleep: AudioContext): void {
  asleep.resume().then(
    () => sleepOnceSilent(asleep),
    () => undefined,
  )
}

function openSpeaker(): void {
  if (speaker !== null || typeof AudioContext === 'undefined' || !isFeedbackOn('sounds')) return
  const opened = new AudioContext()
  opened.addEventListener('statechange', () => sleepOnceSilent(opened))
  speaker = opened
  wake(opened)
}

export function prepareSounds(page: Document): () => void {
  page.addEventListener('click', openSpeaker, { capture: true })
  return () => page.removeEventListener('click', openSpeaker, { capture: true })
}

function keepAwake(seconds: number): void {
  if (speaker === null) return
  silentAt = Math.max(silentAt, speaker.currentTime + seconds)
  wake(speaker)
}

export function expectSound(withinMs: number): void {
  if (isFeedbackOn('sounds')) keepAwake(withinMs / MS_PER_SECOND)
}

export function playSound(sound: Sound, pitch = 1): void {
  if (speaker === null || !isFeedbackOn('sounds')) return
  const { duration, play } = SOUND_SHAPES[sound]
  play(speaker, speaker.currentTime, pitch)
  keepAwake(duration)
}
