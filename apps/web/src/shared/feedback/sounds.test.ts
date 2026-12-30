import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { stubSpeaker, type FakeSpeaker } from '../test/speaker'

async function openApp() {
  vi.resetModules()
  const sounds = await import('./sounds')
  const { chooseFeedback } = await import('./feedbackChoice')
  const stopListening = sounds.prepareSounds(document)
  return { ...sounds, chooseFeedback, stopListening }
}

const tapScreen = () => document.body.click()

describe('the sounds', () => {
  let speakers: typeof FakeSpeaker
  let app: Awaited<ReturnType<typeof openApp>>

  beforeEach(async () => {
    vi.useFakeTimers()
    speakers = stubSpeaker()
    app = await openApp()
  })

  afterEach(() => {
    app.stopListening()
    app.chooseFeedback('sounds', true)
    vi.useRealTimers()
    vi.unstubAllGlobals()
  })

  it('waits for a first tap, which the phone requires, then stays asleep', async () => {
    expect(speakers.opened).toHaveLength(0)
    tapScreen()
    tapScreen()
    await vi.runAllTimersAsync()
    expect(speakers.opened).toHaveLength(1)
    expect(speakers.opened[0]?.resume).toHaveBeenCalledOnce()
    expect(speakers.opened[0]?.state).toBe('suspended')
    expect(speakers.opened[0]?.started).not.toHaveBeenCalled()
  })

  it.each(['pschitt', 'clink'] as const)('plays the %s, then goes back to sleep', async (sound) => {
    tapScreen()
    await vi.runAllTimersAsync()
    app.playSound(sound)
    const [speaker] = speakers.opened
    expect(speaker?.started).toHaveBeenCalled()
    expect(speaker?.state).toBe('running')
    await vi.runAllTimersAsync()
    expect(speaker?.state).toBe('suspended')
  })

  it('plays a clink higher when asked to', async () => {
    tapScreen()
    await vi.runAllTimersAsync()
    app.playSound('clink')
    app.playSound('clink', 1.5)
    const [speaker] = speakers.opened
    const heard = (speaker?.tones ?? []).map((tone) =>
      Number(tone.setValueAtTime.mock.calls[0]?.[0]),
    )
    expect(heard).toHaveLength(6)
    expect(heard.slice(3)).toEqual(heard.slice(0, 3).map((tone) => tone * 1.5))
  })

  it('does not cut a sound that starts during another one', async () => {
    tapScreen()
    await vi.runAllTimersAsync()
    const [speaker] = speakers.opened
    app.playSound('pschitt')
    await vi.advanceTimersByTimeAsync(700)
    app.playSound('clink')
    await vi.advanceTimersByTimeAsync(200)
    expect(speaker?.state).toBe('running')
    await vi.runAllTimersAsync()
    expect(speaker?.state).toBe('suspended')
  })

  it('leaves the phone alone when it takes the sound back', async () => {
    tapScreen()
    await vi.runAllTimersAsync()
    const [speaker] = speakers.opened
    app.playSound('pschitt')
    await vi.advanceTimersByTimeAsync(100)
    speaker?.change('interrupted')
    speaker?.suspend.mockClear()
    await vi.runAllTimersAsync()
    expect(speaker?.suspend).not.toHaveBeenCalled()
  })

  it('wakes up ahead of a sound, so that it starts on time', async () => {
    tapScreen()
    await vi.runAllTimersAsync()
    const [speaker] = speakers.opened
    app.expectSound(800)
    await vi.advanceTimersByTimeAsync(780)
    expect(speaker?.state).toBe('running')
    expect(speaker?.started).not.toHaveBeenCalled()
    await vi.runAllTimersAsync()
    expect(speaker?.state).toBe('suspended')
  })

  it('falls silent when the member turns off sounds that worked', async () => {
    tapScreen()
    await vi.runAllTimersAsync()
    const [speaker] = speakers.opened
    app.chooseFeedback('sounds', false)
    app.expectSound(800)
    app.playSound('pschitt')
    expect(speaker?.started).not.toHaveBeenCalled()
    expect(speaker?.resume).toHaveBeenCalledOnce()
  })

  it('goes back to sleep when the phone gives the sound back', async () => {
    tapScreen()
    await vi.runAllTimersAsync()
    const [speaker] = speakers.opened
    speaker?.change('interrupted')
    speaker?.change('running')
    await vi.runAllTimersAsync()
    expect(speaker?.state).toBe('suspended')
  })

  it('stays silent before any speaker once the sounds are off', async () => {
    app.chooseFeedback('sounds', false)
    tapScreen()
    app.expectSound(800)
    app.playSound('pschitt')
    expect(speakers.opened).toHaveLength(0)
  })

  it('stays silent, without an error, before any tap', () => {
    expect(() => app.playSound('pschitt')).not.toThrow()
    expect(speakers.opened).toHaveLength(0)
  })

  it('never breaks a tap on a phone without sound', () => {
    vi.stubGlobal('AudioContext', undefined)
    expect(tapScreen).not.toThrow()
    expect(() => app.playSound('pschitt')).not.toThrow()
  })
})
