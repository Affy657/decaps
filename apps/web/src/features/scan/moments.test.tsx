import { render } from '@testing-library/react'
import type { ReactElement } from 'react'
import { MemoryRouter } from 'react-router'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { beerWith, formatWith } from '@/features/collection/testBeers'
import { expectSound, playSound } from '@/shared/feedback/sounds'
import { vibrate } from '@/shared/feedback/vibrations'
import { animationsLast, startAnimation } from '@/shared/test/animation'
import { withApp } from '@/shared/test/withApp'
import { LevelUp } from './LevelUp'
import { StagedBeer } from './StagedBeer'

vi.mock('@/shared/feedback/sounds')
vi.mock('@/shared/feedback/vibrations')

const BEER = beerWith({ formats: [formatWith('can50')] })
const PROGRESS = {
  experience: 210,
  level: 6,
  levelProgress: 0,
  remainingExperience: 70,
  tier: null,
}

function play(scene: ReactElement, piece: string, duration = '1s') {
  animationsLast(duration)
  const { container } = render(withApp(<MemoryRouter>{scene}</MemoryRouter>))
  const element = container.querySelector(piece)
  if (element === null) throw new Error(`Nothing matches ${piece}.`)
  startAnimation(element)
}

const sounds = () => vi.mocked(playSound).mock.calls.flat()
const vibrations = () => vi.mocked(vibrate).mock.calls.flat()

describe('what is heard and felt after a scan', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    vi.clearAllMocks()
  })

  afterEach(() => {
    vi.useRealTimers()
    vi.restoreAllMocks()
  })

  it('shakes the cap, opens it with a pschitt, then lets it fall', () => {
    play(<StagedBeer beer={BEER} format="can50" cap="19e" uncapping />, '.uncapping')
    expect(expectSound).toHaveBeenCalledExactlyOnceWith(800)
    vi.advanceTimersByTime(380)
    expect(vibrations()).toEqual(['shake', 'shake', 'shake'])
    expect(sounds()).toEqual([])
    vi.advanceTimersByTime(20)
    expect(vibrations()).toHaveLength(4)
    expect(sounds()).toEqual(['pschitt'])
    vi.runAllTimers()
    expect(vibrations().slice(3)).toEqual(['pop', 'land'])
    expect(sounds()).toEqual(['pschitt', 'clink'])
  })

  it('keeps the pschitt alone when the phone asks for less motion', () => {
    play(<StagedBeer beer={BEER} format="can50" cap="19e" uncapping />, '.uncapping', '0.001s')
    vi.runAllTimers()
    expect(sounds()).toEqual(['pschitt'])
    expect(vibrations()).toEqual(['pop'])
  })

  it('only clinks for a cap that was already open', () => {
    play(<StagedBeer beer={BEER} format="can50" cap="2" />, '.cap')
    vi.advanceTimersByTime(690)
    expect(sounds()).toEqual([])
    vi.advanceTimersByTime(20)
    expect(sounds()).toEqual(['clink'])
  })

  it('feels the beer that lands, without a sound', () => {
    play(<StagedBeer beer={BEER} format="can50" />, '.front')
    vi.runAllTimers()
    expect(expectSound).not.toHaveBeenCalled()
    expect(vibrations()).toEqual(['land'])
    expect(sounds()).toEqual([])
  })

  it('keeps one impact with less motion for a beer without a cap', () => {
    play(<StagedBeer beer={BEER} format="can50" />, '.front', '0.001s')
    expect(vibrations()).toEqual(['land'])
  })

  it('leaves that impact to the cap when there is one', () => {
    play(<StagedBeer beer={BEER} format="can50" cap="2" />, '.front', '0.001s')
    expect(vibrations()).toEqual([])
  })

  it('celebrates a level when its cap touches down', () => {
    play(
      <LevelUp beerId={BEER.id} progress={PROGRESS} gainedTier={null} onScanAgain={vi.fn()} />,
      '.levelCap',
    )
    vi.advanceTimersByTime(690)
    expect(sounds()).toEqual([])
    vi.advanceTimersByTime(20)
    expect(sounds()).toEqual(['pschitt'])
    expect(vibrations()).toEqual(['success'])
  })
})
