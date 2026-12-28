import { fireEvent, render } from '@testing-library/react'
import type { ReactNode } from 'react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { axe } from 'vitest-axe'
import { vibrate } from '@/shared/feedback/vibrations'
import { repeatAnimation } from '@/shared/test/animations'
import { Bubbles } from './Bubbles'
import styles from './Bubbles.module.css'

vi.mock('@/shared/feedback/vibrations')

const BUBBLE = { x: 40, y: 60, width: 20, height: 20 }
const ON_THE_BUBBLE = { clientX: 52, clientY: 72 }

const bubblesIn = (container: HTMLElement) => [
  ...container.querySelectorAll<HTMLElement>(`.${styles['bubble']}`),
]

const poppedIn = (container: HTMLElement) =>
  bubblesIn(container).filter(({ classList }) => classList.contains(styles['popped'] ?? ''))

const burstsIn = (container: HTMLElement) => container.querySelectorAll(`.${styles['burst']}`)

function showBubbles(content: ReactNode = null) {
  const shown = render(
    <main>
      <Bubbles moving />
      {content}
    </main>,
  )
  const layer = shown.container.querySelector<HTMLElement>(`.${styles['bubbles']}`)
  const [bubble] = bubblesIn(shown.container)
  if (layer === null || bubble === undefined) throw new Error('There are no bubbles.')
  bubble.getBoundingClientRect = () => DOMRect.fromRect(BUBBLE)
  const above = [...shown.container.querySelectorAll('main > :not(:first-child)')]
  vi.spyOn(document, 'elementsFromPoint').mockReturnValue([...above, layer])
  return { ...shown, bubble }
}

function tap(target: Element = document.body) {
  fireEvent.pointerDown(target, ON_THE_BUBBLE)
  fireEvent.pointerUp(target, ON_THE_BUBBLE)
}

describe('Bubbles', () => {
  beforeEach(() => {
    vi.spyOn(Element.prototype, 'getBoundingClientRect').mockReturnValue(
      DOMRect.fromRect({ x: 0, y: 900, width: 8, height: 8 }),
    )
  })

  afterEach(() => vi.restoreAllMocks())

  it('is only a decoration', async () => {
    const { container } = showBubbles()
    expect(container.querySelector(`.${styles['bubbles']}`)).toHaveAttribute('aria-hidden', 'true')
    expect(await axe(container)).toHaveNoViolations()
  })

  it('pops the bubble that is touched, with a light vibration', () => {
    const { container, bubble } = showBubbles()
    tap()
    expect(poppedIn(container)).toEqual([bubble])
    expect(burstsIn(container)).toHaveLength(1)
    expect(vibrate).toHaveBeenCalledWith('tap')
  })

  it('has nothing left to pop until the bubble comes back', () => {
    showBubbles()
    tap()
    vi.mocked(vibrate).mockClear()
    tap()
    expect(vibrate).not.toHaveBeenCalled()
  })

  it('brings the bubble back when it rises again from the bottom', () => {
    const { container, bubble } = showBubbles()
    tap()
    repeatAnimation(bubble)
    expect(poppedIn(container)).toEqual([])
    expect(burstsIn(container)).toHaveLength(0)
  })

  it('leaves the bubbles alone when the finger scrolls', () => {
    const { container } = showBubbles()
    fireEvent.pointerDown(document.body, ON_THE_BUBBLE)
    fireEvent.pointerCancel(document.body)
    fireEvent.pointerUp(document.body, ON_THE_BUBBLE)
    expect(poppedIn(container)).toEqual([])
  })

  it('leaves the bubbles alone when the finger is on a button', () => {
    const { container, getByRole } = showBubbles(<button type="button">Scanner</button>)
    tap(getByRole('button'))
    expect(poppedIn(container)).toEqual([])
  })

  it('leaves alone a bubble hidden behind the page', () => {
    const { container, getByText } = showBubbles(
      <p style={{ backgroundColor: 'rgb(255, 247, 227)' }}>Formats</p>,
    )
    tap(getByText('Formats'))
    expect(poppedIn(container)).toEqual([])
  })

  it('leaves alone a bubble hidden behind a picture', () => {
    const { container, getByRole } = showBubbles(<img src="/beer.webp" alt="Sornette" />)
    tap(getByRole('img'))
    expect(poppedIn(container)).toEqual([])
  })

  it('pops a bubble that shows behind a text', () => {
    const { container, getByText } = showBubbles(<p>Formats</p>)
    tap(getByText('Formats'))
    expect(poppedIn(container)).toHaveLength(1)
  })
})
