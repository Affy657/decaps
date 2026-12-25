import { fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { axe } from 'vitest-axe'
import { toRating, type Rating } from '@/shared/domain/rating'
import { vibrate } from '@/shared/feedback/vibrations'
import { RatingInput } from './RatingInput'

vi.mock('@/shared/feedback/vibrations')

const STAR_WIDTH = 48
const onChange = vi.fn<(rating: Rating | null) => void>()

function RatedBeer({ initial }: { readonly initial: number | null }) {
  const [rating, setRating] = useState(initial === null ? null : toRating(initial))
  return (
    <RatingInput
      value={rating}
      ariaLabel="Ta note"
      formatValue={(value) => (value === null ? 'pas notée' : `${value} sur 5`)}
      formatCap={(value) => (value === null ? 'À noter' : `${value}`)}
      onChange={(value) => {
        onChange(value)
        setRating(value)
      }}
    />
  )
}

const star = (position: number) => {
  const found = document.querySelector(`[data-star="${position}"]`)
  if (found === null) throw new Error(`Star ${position} is missing.`)
  return found
}
const slider = () => screen.getByRole('slider', { name: 'Ta note' })
const atStar = (stars: number) => ({ clientX: stars * STAR_WIDTH, isPrimary: true })
const press = (position: number) => fireEvent.pointerDown(star(position), atStar(position - 0.5))
const slideTo = (stars: number) => fireEvent.pointerMove(star(1), atStar(stars))
const release = (stars: number) => fireEvent.pointerUp(star(1), atStar(stars))

const ranks = () =>
  [1, 2, 3, 4, 5].map((position) =>
    (star(position) as HTMLElement).style.getPropertyValue('--star-rank'),
  )

beforeEach(() => {
  vi.clearAllMocks()
  vi.spyOn(Element.prototype, 'getBoundingClientRect').mockReturnValue(
    new DOMRect(0, 0, 5 * STAR_WIDTH, STAR_WIDTH),
  )
})

describe('RatingInput', () => {
  it('gives a whole star on a tap, then half a star on the next one', async () => {
    render(<RatedBeer initial={null} />)
    await userEvent.click(star(4))
    expect(onChange).toHaveBeenLastCalledWith(4)
    await userEvent.click(star(4))
    expect(onChange).toHaveBeenLastCalledWith(3.5)
  })

  it('follows the finger by half stars, and keeps the rating once it lifts', () => {
    render(<RatedBeer initial={null} />)
    press(1)
    expect(screen.getByText('1')).toBeInTheDocument()
    slideTo(3.3)
    expect(screen.getByText('3.5')).toBeInTheDocument()
    slideTo(4.2)
    expect(screen.getByText('4.5')).toBeInTheDocument()
    expect(onChange).not.toHaveBeenCalled()
    release(4.2)
    expect(onChange).toHaveBeenCalledExactlyOnceWith(4.5)
    expect(slider()).toHaveAttribute('aria-valuetext', '4.5 sur 5')
  })

  it('takes a trembling finger for a tap', () => {
    render(<RatedBeer initial={null} />)
    press(3)
    slideTo(2.45)
    release(2.45)
    expect(onChange).toHaveBeenCalledExactlyOnceWith(3)
  })

  it('removes the rating when the finger slides before the first star', () => {
    render(<RatedBeer initial={4} />)
    press(2)
    slideTo(-0.2)
    expect(screen.getByText('À noter')).toBeInTheDocument()
    release(-0.2)
    expect(onChange).toHaveBeenCalledExactlyOnceWith(null)
  })

  it('saves nothing when the finger comes back to the same rating', () => {
    render(<RatedBeer initial={3} />)
    press(5)
    slideTo(2.9)
    release(2.9)
    expect(onChange).not.toHaveBeenCalled()
  })

  it('gives the rating back when the page scrolls instead', () => {
    render(<RatedBeer initial={2} />)
    press(5)
    fireEvent.pointerCancel(star(5), atStar(4.5))
    expect(screen.getByText('2')).toBeInTheDocument()
    release(4.5)
    expect(onChange).not.toHaveBeenCalled()
  })

  it('ignores a second finger and the other buttons of a mouse', () => {
    render(<RatedBeer initial={2} />)
    fireEvent.pointerDown(star(5), { ...atStar(4.5), isPrimary: false })
    release(4.5)
    fireEvent.pointerDown(star(5), { ...atStar(4.5), button: 2 })
    release(4.5)
    expect(onChange).not.toHaveBeenCalled()
  })

  it('is felt at each half star, not at each move', () => {
    render(<RatedBeer initial={null} />)
    press(1)
    slideTo(2.2)
    slideTo(2.3)
    slideTo(2.7)
    release(2.7)
    expect(vibrate).toHaveBeenCalledTimes(3)
    expect(vibrate).toHaveBeenLastCalledWith('tap')
  })

  it('fills one star after the other on a tap, and all at once under a finger that slides', () => {
    render(<RatedBeer initial={null} />)
    press(3)
    expect(ranks()).toEqual(['0', '1', '2', '3', '4'])
    slideTo(4.8)
    expect(ranks()).toEqual(['0', '0', '0', '0', '0'])
  })

  it('is a slider by half stars for a keyboard, where zero removes the rating', () => {
    render(<RatedBeer initial={null} />)
    expect(slider()).toHaveAttribute('aria-valuetext', 'pas notée')
    expect(slider()).toHaveAttribute('step', '0.5')
    fireEvent.change(slider(), { target: { value: '0.5' } })
    expect(onChange).toHaveBeenLastCalledWith(0.5)
    expect(vibrate).toHaveBeenCalledExactlyOnceWith('tap')
    fireEvent.change(slider(), { target: { value: '0' } })
    expect(onChange).toHaveBeenLastCalledWith(null)
  })

  it('has no accessibility violation', async () => {
    const { container } = render(<RatedBeer initial={2} />)
    expect(await axe(container)).toHaveNoViolations()
  })
})
