import { vi } from 'vitest'

const parameter = () => ({
  value: 0,
  setValueAtTime: vi.fn(),
  exponentialRampToValueAtTime: vi.fn(),
})

const node = () => ({ connect: vi.fn((next: unknown) => next) })

export class FakeSpeaker extends EventTarget {
  static readonly opened: FakeSpeaker[] = []

  readonly sampleRate = 100
  readonly destination = node()
  readonly started = vi.fn()
  private readonly openedAt = Date.now()
  state: AudioContextState = 'suspended'

  readonly resume = vi.fn(() => {
    this.state = 'running'
    return Promise.resolve()
  })
  readonly suspend = vi.fn(() => {
    this.state = 'suspended'
    return Promise.resolve()
  })

  constructor() {
    super()
    FakeSpeaker.opened.push(this)
  }

  change(state: AudioContextState): void {
    this.state = state
    this.dispatchEvent(new Event('statechange'))
  }

  get currentTime(): number {
    return (Date.now() - this.openedAt) / 1000
  }

  readonly createGain = () => ({ ...node(), gain: parameter() })
  readonly createBiquadFilter = () => ({
    ...node(),
    type: 'lowpass',
    frequency: parameter(),
    Q: parameter(),
  })
  readonly tones: ReturnType<typeof parameter>[] = []
  readonly createOscillator = () => {
    const frequency = parameter()
    this.tones.push(frequency)
    return { ...node(), type: 'sine', frequency, start: this.started, stop: vi.fn() }
  }
  readonly createBufferSource = () => ({
    ...node(),
    buffer: null,
    start: this.started,
    stop: vi.fn(),
  })
  readonly createBuffer = (_channels: number, length: number) => {
    const samples = new Float32Array(length)
    return { getChannelData: () => samples }
  }
}

export function stubSpeaker(): typeof FakeSpeaker {
  FakeSpeaker.opened.length = 0
  vi.stubGlobal('AudioContext', FakeSpeaker)
  return FakeSpeaker
}
