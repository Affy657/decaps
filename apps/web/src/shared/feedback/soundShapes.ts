type Speaker = Pick<
  BaseAudioContext,
  | 'createBiquadFilter'
  | 'createBuffer'
  | 'createBufferSource'
  | 'createGain'
  | 'createOscillator'
  | 'destination'
  | 'sampleRate'
>

type Shape = {
  readonly duration: number
  readonly play: (speaker: Speaker, at: number, pitch: number) => void
}

type Envelope = {
  readonly at: number
  readonly peak: number
  readonly rise: number
  readonly hold?: number
  readonly fall: number
}

const SILENCE = 0.0001
const HELD_SHARE = 0.55

function loudness(speaker: Speaker, { at, peak, rise, hold = 0, fall }: Envelope): GainNode {
  const level = speaker.createGain()
  level.gain.setValueAtTime(SILENCE, at)
  level.gain.exponentialRampToValueAtTime(peak, at + rise)
  if (hold > 0) level.gain.exponentialRampToValueAtTime(peak * HELD_SHARE, at + rise + hold)
  level.gain.exponentialRampToValueAtTime(SILENCE, at + rise + hold + fall)
  level.connect(speaker.destination)
  return level
}

function noise(speaker: Speaker, duration: number): AudioBufferSourceNode {
  const buffer = speaker.createBuffer(
    1,
    Math.ceil(speaker.sampleRate * duration),
    speaker.sampleRate,
  )
  const samples = buffer.getChannelData(0)
  for (let index = 0; index < samples.length; index += 1) samples[index] = Math.random() * 2 - 1
  const source = speaker.createBufferSource()
  source.buffer = buffer
  return source
}

type Ring = Envelope & { readonly from: number; readonly to: number }

function ring(speaker: Speaker, { from, to, ...envelope }: Ring): void {
  const { at, rise, fall } = envelope
  const tone = speaker.createOscillator()
  tone.frequency.setValueAtTime(from, at)
  tone.frequency.exponentialRampToValueAtTime(to, at + rise + fall)
  tone.connect(loudness(speaker, envelope))
  tone.start(at)
  tone.stop(at + rise + fall)
}

const GAS = { peak: 0.5, rise: 0.015, hold: 0.24, fall: 0.55, from: 7600, to: 3000 }
const GAS_DURATION = GAS.rise + GAS.hold + GAS.fall
const CRACK = { peak: 0.45, rise: 0.002, fall: 0.07, from: 520, to: 110 }
const METAL = [
  { from: 2350, to: 2320, peak: 0.22, fall: 0.16 },
  { from: 3890, to: 3850, peak: 0.15, fall: 0.11 },
  { from: 6120, to: 6060, peak: 0.09, fall: 0.07 },
]
const METAL_RISE = 0.002

function releaseGas(speaker: Speaker, at: number): void {
  const filter = speaker.createBiquadFilter()
  filter.type = 'bandpass'
  filter.Q.value = 0.7
  filter.frequency.setValueAtTime(GAS.from, at)
  filter.frequency.exponentialRampToValueAtTime(GAS.to, at + GAS_DURATION)
  const gas = noise(speaker, GAS_DURATION)
  gas.connect(filter)
  filter.connect(loudness(speaker, { ...GAS, at }))
  gas.start(at)
}

export const SOUND_SHAPES = {
  pschitt: {
    duration: GAS_DURATION,
    play: (speaker, at) => {
      ring(speaker, { ...CRACK, at })
      releaseGas(speaker, at)
    },
  },
  clink: {
    duration: METAL_RISE + Math.max(...METAL.map(({ fall }) => fall)),
    play: (speaker, at, pitch) => {
      for (const { from, to, ...partial } of METAL) {
        ring(speaker, { ...partial, from: from * pitch, to: to * pitch, rise: METAL_RISE, at })
      }
    },
  },
} satisfies Record<string, Shape>

export type Sound = keyof typeof SOUND_SHAPES
