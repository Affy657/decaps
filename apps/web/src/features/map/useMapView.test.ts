import { act, renderHook, waitFor } from '@testing-library/react'
import type { PointerEvent } from 'react'
import { describe, expect, it, vi } from 'vitest'
import { useMapView } from './useMapView'

const SIZE = { width: 400, height: 400 }
const START = { x: 20_000, y: 14_000, scale: 0.1 }

function openView() {
  const stage = { current: document.createElement('div') }
  const onRest = vi.fn()
  const { result } = renderHook(() =>
    useMapView({ stage, size: SIZE, startAt: () => START, onRest }),
  )
  const finger =
    (kind: 'onPointerDown' | 'onPointerMove' | 'onPointerUp', buttons = 1) =>
    (pointerId: number, clientX: number, timeStamp: number) =>
      act(() => {
        const type = kind.slice(2).toLowerCase()
        const event = { pointerId, clientX, clientY: 200, timeStamp, button: 0, buttons, type }
        result.current.fingers[kind](event as PointerEvent)
      })
  return {
    result,
    onRest,
    press: finger('onPointerDown'),
    move: finger('onPointerMove'),
    lift: finger('onPointerUp', 0),
    hover: finger('onPointerMove', 0),
    pinchOnTrackpad: (deltaY: number) =>
      act(() => {
        stage.current.dispatchEvent(new WheelEvent('wheel', { deltaY, ctrlKey: true }))
      }),
  }
}

describe('useMapView', () => {
  it('goes on for a while when I throw the map', async () => {
    const { result, onRest, press, move, lift } = openView()
    press(1, 200, 0)
    move(1, 180, 16)
    move(1, 160, 32)
    lift(1, 160, 34)
    expect(onRest).not.toHaveBeenCalled()
    await waitFor(() => expect(onRest).toHaveBeenCalled())
    expect(result.current.view.x).toBeGreaterThan(20_400)
  })

  it('stops where my finger stops', () => {
    const { result, onRest, press, move, lift } = openView()
    press(1, 200, 0)
    move(1, 160, 16)
    lift(1, 160, 400)
    expect(onRest).toHaveBeenCalledWith(result.current.view)
    expect(result.current.view.x).toBe(20_400)
  })

  it('stays in place at the end of a pinch', () => {
    const { result, onRest, press, move, lift } = openView()
    press(1, 150, 0)
    press(2, 250, 0)
    move(1, 100, 16)
    move(2, 300, 16)
    lift(1, 100, 17)
    lift(2, 300, 17)
    expect(onRest).toHaveBeenCalledWith(result.current.view)
    expect(result.current.view).toMatchObject({ x: expect.closeTo(20_000), y: 14_000 })
  })

  it('lets go of a mouse released outside the map', () => {
    const { result, press, hover } = openView()
    press(1, 200, 0)
    hover(1, 100, 16)
    hover(1, 50, 32)
    expect(result.current.view).toEqual(START)
  })

  it('settles once a pinch on a trackpad stops', async () => {
    const { result, onRest, pinchOnTrackpad } = openView()
    pinchOnTrackpad(-40)
    pinchOnTrackpad(-40)
    expect(result.current.isMoving).toBe(true)
    expect(onRest).not.toHaveBeenCalled()
    await waitFor(() => expect(onRest).toHaveBeenCalledTimes(1))
    await waitFor(() => expect(result.current.isMoving).toBe(false))
    expect(result.current.view.scale).toBeGreaterThan(START.scale)
  })

  it('leaves a tap to the cap under it', () => {
    const { result, onRest, press, move, lift } = openView()
    press(1, 200, 0)
    move(1, 203, 16)
    lift(1, 203, 30)
    expect(result.current.wasDragged()).toBe(false)
    expect(result.current.view).toEqual(START)
    expect(onRest).not.toHaveBeenCalled()
  })
})
