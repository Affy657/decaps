import { act, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { axe } from 'vitest-axe'
import { playSound } from '@/shared/feedback/sounds'
import { vibrate } from '@/shared/feedback/vibrations'
import { animationsLast, startAnimation } from '@/shared/test/animation'
import { withTexts } from '@/shared/test/withTexts'
import { AlbumFull } from './AlbumFull'

vi.mock('@/shared/feedback/sounds')
vi.mock('@/shared/feedback/vibrations')

const caps = () => screen.getByText('Album complet !').querySelectorAll('svg')

function burstOf({ firstElementChild }: Element) {
  if (firstElementChild === null) throw new Error('No cap bursts.')
  return firstElementChild
}

describe('AlbumFull', () => {
  let show: (isIntersecting: boolean) => void
  const disconnect = vi.fn()

  beforeEach(() => {
    vi.stubGlobal(
      'IntersectionObserver',
      class {
        constructor(notify: (entries: unknown[]) => void) {
          show = (isIntersecting) => act(() => notify([{ isIntersecting }]))
        }
        observe = vi.fn()
        disconnect = disconnect
      },
    )
  })

  afterEach(() => {
    vi.useRealTimers()
    vi.unstubAllGlobals()
    vi.restoreAllMocks()
    vi.clearAllMocks()
  })

  it('bursts into caps once its words are on the screen', async () => {
    const { container } = render(withTexts(<AlbumFull />))
    show(false)
    expect(caps()).toHaveLength(0)
    show(true)
    expect(caps().length).toBeGreaterThan(20)
    expect(disconnect).toHaveBeenCalledOnce()
    expect(await axe(container)).toHaveNoViolations()
  })

  it('comes into view by itself, once', () => {
    const scroll = vi.spyOn(Element.prototype, 'scrollIntoView')
    render(withTexts(<AlbumFull />))
    show(true)
    const words = screen.getByText('Album complet !')
    startAnimation(words)
    expect(scroll).toHaveBeenCalledWith({ block: 'nearest', behavior: 'smooth' })
    scroll.mockClear()
    startAnimation(burstOf(words))
    expect(scroll).not.toHaveBeenCalled()
  })

  it('leaves the page still for a member who wants less motion', () => {
    vi.stubGlobal('matchMedia', () => ({ matches: true }))
    const scroll = vi.spyOn(Element.prototype, 'scrollIntoView')
    render(withTexts(<AlbumFull />))
    startAnimation(screen.getByText('Album complet !'))
    expect(scroll).not.toHaveBeenCalled()
  })

  it('is heard and felt as the caps leave', () => {
    vi.useFakeTimers()
    render(withTexts(<AlbumFull />))
    show(true)
    animationsLast('2s')
    startAnimation(burstOf(screen.getByText('Album complet !')))
    vi.runAllTimers()
    expect(playSound).toHaveBeenCalledExactlyOnceWith('pschitt')
    expect(vibrate).toHaveBeenCalledExactlyOnceWith('success')
  })

  it('bursts at once where the browser cannot tell what is on the screen', () => {
    vi.stubGlobal('IntersectionObserver', undefined)
    render(withTexts(<AlbumFull />))
    expect(caps().length).toBeGreaterThan(20)
  })
})
