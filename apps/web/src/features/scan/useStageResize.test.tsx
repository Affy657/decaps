import { render } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { useStageResize } from './useStageResize'

const cancel = vi.fn()
const animate = vi.fn(() => ({ cancel }))
let stageHeight = 0
let resize = () => undefined as void

type StageProps = { readonly step: string; readonly waitsForCap?: boolean }

function Stage({ step, waitsForCap = false }: StageProps) {
  return <div ref={useStageResize(step, waitsForCap)} />
}

function showStage(height: number) {
  stageHeight = height
  const { rerender, unmount } = render(<Stage step="toAdd" />)
  resize()
  return { rerender, unmount }
}

describe('useStageResize', () => {
  beforeEach(() => {
    vi.stubGlobal(
      'ResizeObserver',
      class {
        constructor(onResize: () => void) {
          resize = onResize
        }
        observe = () => undefined
        disconnect = () => undefined
      },
    )
    vi.spyOn(HTMLElement.prototype, 'offsetHeight', 'get').mockImplementation(() => stageHeight)
    HTMLElement.prototype.animate = animate as never
  })

  afterEach(() => {
    vi.unstubAllGlobals()
    vi.restoreAllMocks()
    animate.mockClear()
    cancel.mockClear()
    Reflect.deleteProperty(HTMLElement.prototype, 'animate')
  })

  it('slides the stage from the height it had to its new one', () => {
    const { rerender } = showStage(500)
    stageHeight = 260
    rerender(<Stage step="added" />)
    expect(animate).toHaveBeenCalledExactlyOnceWith(
      { height: ['500px', '260px'] },
      expect.objectContaining({ delay: 0 }),
    )
  })

  it('waits for the cap to pop before it shrinks', () => {
    const { rerender } = showStage(500)
    rerender(<Stage step="added" waitsForCap />)
    expect(animate).toHaveBeenCalledWith(
      expect.anything(),
      expect.objectContaining({ delay: 1500 }),
    )
  })

  it('stays still when it first shows up', () => {
    showStage(500)
    expect(animate).not.toHaveBeenCalled()
  })

  it('jumps to its new height for who wants less motion', () => {
    vi.stubGlobal('matchMedia', () => ({ matches: true }))
    const { rerender } = showStage(500)
    rerender(<Stage step="added" />)
    expect(animate).not.toHaveBeenCalled()
  })

  it('stops sliding when it leaves', () => {
    const { rerender, unmount } = showStage(500)
    rerender(<Stage step="added" />)
    unmount()
    expect(cancel).toHaveBeenCalledOnce()
  })
})
