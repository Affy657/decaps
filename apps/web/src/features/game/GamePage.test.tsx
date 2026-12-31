import { onlineManager } from '@tanstack/react-query'
import { act, fireEvent, render, screen } from '@testing-library/react'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { axe } from 'vitest-axe'
import * as sounds from '@/shared/feedback/sounds'
import { keepLanguageChoice } from '@/shared/i18n/languages'
import { loadPageTexts } from '@/shared/i18n/pageTexts'
import { stubPen } from '@/shared/test/pen'
import { removeVibrator, stubVibrator } from '@/shared/test/vibrator'
import { withTexts } from '@/shared/test/withTexts'
import { GamePage } from './GamePage'
import { keepRecord, readRecord } from './record'

const LONG_ENOUGH_TO_LOSE = 20_000
const FAR_RIGHT = 0.9
const MIDDLE = 0.5
const WANTED_PLACE = 300
const PILE_HEIGHT = 400

const board = () => screen.getByText('Des capsules tombent sur ta pile')
const lives = () => screen.getByRole('img', { name: /te reste/ })
const wanted = () => screen.getByRole('img', { name: /^Attrape/ }).getAttribute('aria-label')
const after = (time: number) => act(() => vi.advanceTimersByTimeAsync(time))

async function openGame() {
  const router = createMemoryRouter(
    [
      { path: '/before', element: 'The screen before' },
      { path: '/app/game', loader: loadPageTexts, Component: GamePage },
    ],
    { initialEntries: ['/before', '/app/game'] },
  )
  const { container, unmount } = render(withTexts(<RouterProvider router={router} />))
  await after(1)
  return { container, unmount, path: () => router.state.location.pathname }
}

async function loseARound() {
  fireEvent.pointerDown(board(), { clientX: 0 })
  vi.spyOn(Math, 'random').mockReturnValue(FAR_RIGHT)
  await after(LONG_ENOUGH_TO_LOSE)
}

async function catchCaps(seconds: number) {
  vi.spyOn(Math, 'random').mockReturnValue(MIDDLE)
  fireEvent.pointerDown(board(), { clientX: WANTED_PLACE })
  await after(seconds * 1000)
}

const picturesOn = ({ strokes }: ReturnType<typeof stubPen>) =>
  strokes.filter(({ name }) => name === 'clearRect').length

const dropsOn = ({ strokes }: ReturnType<typeof stubPen>) =>
  strokes.filter(({ name }) => name === 'arc').length

function placeOfPile({ strokes }: ReturnType<typeof stubPen>): number {
  const picture = strokes.slice(strokes.findLastIndex(({ name }) => name === 'clearRect'))
  const bottomCap = picture.find(
    ({ name, values }) => name === 'translate' && Number(values[1]) > PILE_HEIGHT,
  )
  return Number(bottomCap?.values[0])
}

describe('GamePage', () => {
  let canvas: ReturnType<typeof stubPen>

  beforeEach(async () => {
    keepLanguageChoice('fr')
    await loadPageTexts()
    vi.useFakeTimers()
    canvas = stubPen()
    vi.spyOn(HTMLCanvasElement.prototype, 'clientWidth', 'get').mockReturnValue(390)
    vi.spyOn(HTMLCanvasElement.prototype, 'clientHeight', 'get').mockReturnValue(844)
    vi.stubGlobal(
      'fetch',
      vi.fn(() => Promise.reject(new TypeError('No network'))),
    )
  })

  afterEach(() => {
    vi.useRealTimers()
    vi.restoreAllMocks()
    vi.unstubAllGlobals()
    localStorage.clear()
    onlineManager.setOnline(true)
    removeVibrator()
  })

  it('waits for a first touch before anything falls', async () => {
    await openGame()
    await after(10_000)
    expect(screen.getByRole('heading', { name: '1 capsule' })).toBeInTheDocument()
    expect(screen.getByText('Attrape la bonne !')).toBeInTheDocument()
    expect(lives()).toHaveAccessibleName('Il te reste 3 vies')
    expect(screen.queryByText(/^Ton record/)).not.toBeInTheDocument()
    fireEvent.pointerDown(board(), { clientX: 195 })
    expect(screen.queryByText('Attrape la bonne !')).not.toBeInTheDocument()
  })

  it('shows which cap to catch, and moves on once it is caught', async () => {
    vi.spyOn(Math, 'random').mockReturnValue(MIDDLE)
    await openGame()
    const first = wanted()
    await catchCaps(3)
    expect(wanted()).not.toBe(first)
    expect(lives()).toHaveAccessibleName('Il te reste 3 vies')
  })

  it.each([
    { calm: false, drops: 'splashes' },
    { calm: true, drops: 'does not splash' },
  ])('$drops when less motion is $calm', async ({ calm }) => {
    vi.spyOn(window, 'matchMedia').mockReturnValue(
      Object.assign(window.matchMedia(''), { matches: calm }),
    )
    await openGame()
    await catchCaps(3)
    expect(dropsOn(canvas) > 0).toBe(!calm)
  })

  it('plays a rising note at each catch, and a low one for a wrong cap', async () => {
    const played = vi.spyOn(sounds, 'playSound').mockReturnValue(undefined)
    await openGame()
    await catchCaps(20)
    const pitches = played.mock.calls.map(([, pitch]) => pitch)
    expect(pitches.slice(0, 2)).toEqual([1, 9 / 8])
    expect(pitches).toContain(0.6)
  })

  it('paints again only while something can move', async () => {
    const { container } = await openGame()
    await after(100)
    const paintedIn = async (time: number) => {
      const before = picturesOn(canvas)
      await after(time)
      return picturesOn(canvas) - before
    }
    expect(picturesOn(canvas)).toBeGreaterThan(0)
    expect(await paintedIn(1000)).toBe(0)
    fireEvent(window, new Event('resize'))
    expect(await paintedIn(1000)).toBe(1)
    fireEvent.pointerMove(board(), { clientX: 300 })
    expect(await paintedIn(1000)).toBe(1)
    await loseARound()
    expect(container.querySelector('canvas')).toBeInTheDocument()
    expect(await paintedIn(1000)).toBe(0)
  })

  it('counts each cap that lands on the pile, with a vibration', async () => {
    const vibrator = stubVibrator()
    await openGame()
    await catchCaps(3)
    expect(screen.getByRole('heading', { name: '2 capsules' })).toBeInTheDocument()
    expect(vibrator).toHaveBeenCalledWith(12)
  })

  it('takes a life for each mistake, then ends', async () => {
    await openGame()
    fireEvent.pointerDown(board(), { clientX: 0 })
    vi.spyOn(Math, 'random').mockReturnValue(FAR_RIGHT)
    await after(3800)
    expect(lives()).toHaveAccessibleName('Il te reste 2 vies')
    await after(LONG_ENOUGH_TO_LOSE)
    expect(lives()).toHaveAccessibleName('Il ne te reste plus de vie')
    expect(screen.getByRole('heading', { name: 'Tout s’écroule' })).toBeInTheDocument()
  })

  it('moves the pile as far as the finger slides and further, wherever it lands', async () => {
    await openGame()
    fireEvent.pointerDown(board(), { clientX: 20, pointerId: 1, pointerType: 'touch' })
    await after(300)
    const start = placeOfPile(canvas)
    fireEvent.pointerMove(board(), { clientX: 70, pointerId: 1, pointerType: 'touch' })
    await after(500)
    expect(placeOfPile(canvas) - start).toBeGreaterThan(55)
    expect(placeOfPile(canvas) - start).toBeLessThan(100)
  })

  it('leaves the pile in place when the finger is lifted and put down elsewhere', async () => {
    await openGame()
    fireEvent.pointerDown(board(), { clientX: 200, pointerId: 1, pointerType: 'touch' })
    await after(300)
    const start = placeOfPile(canvas)
    fireEvent.pointerUp(board(), { clientX: 200, pointerId: 1, pointerType: 'touch' })
    fireEvent.pointerDown(board(), { clientX: 350, pointerId: 2, pointerType: 'touch' })
    await after(500)
    expect(placeOfPile(canvas)).toBeCloseTo(start, 0)
  })

  it('listens to one finger at a time', async () => {
    await openGame()
    fireEvent.pointerDown(board(), { clientX: 200, pointerId: 1, pointerType: 'touch' })
    await after(300)
    const start = placeOfPile(canvas)
    fireEvent.pointerDown(board(), { clientX: 20, pointerId: 2, pointerType: 'touch' })
    fireEvent.pointerMove(board(), { clientX: 60, pointerId: 1, pointerType: 'touch' })
    await after(500)
    expect(placeOfPile(canvas)).toBeCloseTo(start, 0)
    fireEvent.pointerMove(board(), { clientX: 60, pointerId: 2, pointerType: 'touch' })
    await after(500)
    expect(placeOfPile(canvas)).toBeGreaterThan(start)
  })

  it('goes back to the first finger when the second one is lifted', async () => {
    await openGame()
    fireEvent.pointerDown(board(), { clientX: 20, pointerId: 1, pointerType: 'touch' })
    fireEvent.pointerDown(board(), { clientX: 200, pointerId: 2, pointerType: 'touch' })
    fireEvent.pointerUp(board(), { clientX: 200, pointerId: 2, pointerType: 'touch' })
    await after(300)
    const start = placeOfPile(canvas)
    fireEvent.pointerMove(board(), { clientX: 20, pointerId: 1, pointerType: 'touch' })
    fireEvent.pointerMove(board(), { clientX: 60, pointerId: 1, pointerType: 'touch' })
    await after(500)
    expect(placeOfPile(canvas)).toBeGreaterThan(start)
  })

  it('stops while the member is elsewhere, and waits for them to touch the screen', async () => {
    await openGame()
    await catchCaps(3)
    const title = screen.getByRole('heading', { level: 1 }).textContent
    const visibility = vi.spyOn(document, 'visibilityState', 'get').mockReturnValue('hidden')
    fireEvent(document, new Event('visibilitychange'))
    visibility.mockReturnValue('visible')
    fireEvent(document, new Event('visibilitychange'))
    await after(LONG_ENOUGH_TO_LOSE)
    expect(screen.getByText('Pause')).toBeInTheDocument()
    expect(screen.getByRole('heading', { level: 1, name: title ?? '' })).toBeInTheDocument()
    expect(lives()).toHaveAccessibleName('Il te reste 3 vies')
    fireEvent.pointerDown(board(), { clientX: 195 })
    expect(screen.queryByText('Pause')).not.toBeInTheDocument()
  })

  it('follows a mouse, then the arrows of a keyboard', async () => {
    await openGame()
    fireEvent.keyDown(window, { key: 'a' })
    expect(screen.getByText('Attrape la bonne !')).toBeInTheDocument()
    fireEvent.keyDown(window, { key: 'ArrowLeft' })
    expect(screen.queryByText('Attrape la bonne !')).not.toBeInTheDocument()
    await after(500)
    const left = placeOfPile(canvas)
    fireEvent.pointerMove(board(), { clientX: 300, pointerType: 'mouse' })
    await after(500)
    const right = placeOfPile(canvas)
    expect(right).toBeGreaterThan(left)
    fireEvent.keyDown(window, { key: 'ArrowRight' })
    await after(500)
    expect(placeOfPile(canvas)).toBeGreaterThan(right)
  })

  it('celebrates a new record and keeps it', async () => {
    const { container } = await openGame()
    await catchCaps(4)
    await loseARound()
    expect(screen.getByRole('heading', { name: 'Nouveau record\u00a0!' })).toHaveFocus()
    const record = readRecord()
    expect(record).toBeGreaterThan(1)
    expect(screen.getByText(`Ta pile est montée à ${record} capsules.`)).toBeInTheDocument()
    vi.useRealTimers()
    expect(await axe(container)).toHaveNoViolations()
  })

  it('recalls the record when it still stands', async () => {
    keepRecord(1234)
    await openGame()
    await loseARound()
    expect(
      screen.getByText('Ta pile est montée à 1 capsule. Ton record : 1 234 capsules.'),
    ).toBeInTheDocument()
    expect(readRecord()).toBe(1234)
  })

  it('shows the record to beat before the round', async () => {
    keepRecord(42)
    await openGame()
    expect(screen.getByText('Ton record : 42 capsules.')).toBeInTheDocument()
    fireEvent.pointerDown(board(), { clientX: 195 })
    expect(screen.queryByText('Ton record : 42 capsules.')).not.toBeInTheDocument()
  })

  it('keeps a record as soon as it falls, even when the member leaves before the end', async () => {
    keepRecord(2)
    const { unmount } = await openGame()
    await catchCaps(6)
    unmount()
    expect(readRecord()).toBeGreaterThan(2)
  })

  it('starts again from one cap and every life, without waiting for another touch', async () => {
    await openGame()
    await loseARound()
    fireEvent.click(screen.getByRole('button', { name: 'Rejouer' }))
    expect(screen.queryByRole('button', { name: 'Rejouer' })).not.toBeInTheDocument()
    expect(screen.queryByText('Empile tout !')).not.toBeInTheDocument()
    expect(screen.getByRole('heading', { name: '1 capsule' })).toBeInTheDocument()
    expect(lives()).toHaveAccessibleName('Il te reste 3 vies')
    await after(LONG_ENOUGH_TO_LOSE)
    expect(screen.getByRole('button', { name: 'Rejouer' })).toBeInTheDocument()
  })

  it.each(['Retour', 'Arrêter de jouer'])(
    'goes back to the screen before with "%s"',
    async (name) => {
      const { path } = await openGame()
      await loseARound()
      fireEvent.click(screen.getByRole('button', { name }))
      await after(1)
      expect(path()).toBe('/before')
    },
  )

  it('says when the network is back, without stopping the round', async () => {
    onlineManager.setOnline(false)
    const { path } = await openGame()
    await catchCaps(1)
    expect(screen.queryByRole('button', { name: 'Le réseau est revenu' })).not.toBeInTheDocument()
    act(() => onlineManager.setOnline(true))
    expect(path()).toBe('/app/game')
    fireEvent.click(screen.getByRole('button', { name: 'Le réseau est revenu' }))
    await after(1)
    expect(path()).toBe('/before')
  })

  it('looks for the network by itself at the end of a round', async () => {
    onlineManager.setOnline(false)
    await openGame()
    vi.stubGlobal(
      'fetch',
      vi.fn(() => Promise.resolve(new Response(null, { status: 204 }))),
    )
    await loseARound()
    expect(screen.getByRole('button', { name: 'Le réseau est revenu' })).toBeInTheDocument()
  })

  it('says nothing of the network to a member who came from the settings', async () => {
    await openGame()
    expect(screen.queryByRole('button', { name: 'Le réseau est revenu' })).not.toBeInTheDocument()
  })

  it('stops drawing once the member has left', async () => {
    const { unmount } = await openGame()
    unmount()
    canvas.wipe()
    await after(500)
    expect(canvas.strokes).toEqual([])
  })
})
