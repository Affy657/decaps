import { render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { animationsLast, startAnimation } from '../test/animation'
import { removeVibrator, stubVibrator } from '../test/vibrator'
import { useMoments, type Moments } from './useMoments'

const MOMENTS: Moments = {
  steps: [
    { at: 0.25, vibration: 'shake' },
    { at: 0.5, sound: 'pschitt', vibration: 'pop' },
  ],
  still: { vibration: 'pop' },
}

function Scene({ moments = MOMENTS }: { readonly moments?: Moments }) {
  const follow = useMoments(moments)
  return (
    <div data-testid="cap" onAnimationStart={follow}>
      <span data-testid="word" />
    </div>
  )
}

describe('the moments of an animation', () => {
  let vibrator: ReturnType<typeof stubVibrator>

  beforeEach(() => {
    vi.useFakeTimers()
    vibrator = stubVibrator()
    animationsLast('2s')
  })

  afterEach(() => {
    vi.restoreAllMocks()
    vi.useRealTimers()
    removeVibrator()
  })

  it('are felt when the animation reaches them', () => {
    render(<Scene />)
    startAnimation(screen.getByTestId('cap'))
    vi.advanceTimersByTime(499)
    expect(vibrator).not.toHaveBeenCalled()
    vi.advanceTimersByTime(1)
    expect(vibrator).toHaveBeenCalledOnce()
    vi.advanceTimersByTime(500)
    expect(vibrator).toHaveBeenCalledTimes(2)
  })

  it('are played once, even if the screen comes back and moves again', () => {
    render(<Scene />)
    startAnimation(screen.getByTestId('cap'))
    vi.runAllTimers()
    startAnimation(screen.getByTestId('cap'))
    vi.runAllTimers()
    expect(vibrator).toHaveBeenCalledTimes(2)
  })

  it('ignore the animations of what is inside', () => {
    render(<Scene />)
    startAnimation(screen.getByTestId('word'))
    vi.runAllTimers()
    expect(vibrator).not.toHaveBeenCalled()
  })

  it('stop when the member leaves the screen', () => {
    const { unmount } = render(<Scene />)
    startAnimation(screen.getByTestId('cap'))
    unmount()
    vi.runAllTimers()
    expect(vibrator).not.toHaveBeenCalled()
  })

  it('shrink to the main one for a member who wants less motion', () => {
    animationsLast('0.001s')
    render(<Scene />)
    startAnimation(screen.getByTestId('cap'))
    vi.runAllTimers()
    expect(vibrator).toHaveBeenCalledOnce()
  })

  it('are all skipped with less motion when none is the main one', () => {
    animationsLast('0.001s')
    render(<Scene moments={{ steps: MOMENTS.steps }} />)
    startAnimation(screen.getByTestId('cap'))
    vi.runAllTimers()
    expect(vibrator).not.toHaveBeenCalled()
  })
})
