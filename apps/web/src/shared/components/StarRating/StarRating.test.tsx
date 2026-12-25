import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import userEvent from '@testing-library/user-event'
import { axe } from 'vitest-axe'
import { toRating, type Rating } from '../../domain/rating'
import { StarRating } from './StarRating'
import { vibrate } from '@/shared/feedback/vibrations'

vi.mock('@/shared/feedback/vibrations')

const rating = (value: number) => toRating(value) as Rating
const formatValue = (value: Rating | null) => (value === null ? 'pas notée' : `${value} sur 5`)

const rate = (value: number | null) => (
  <StarRating
    value={value === null ? null : rating(value)}
    ariaLabel="Ta note"
    formatValue={formatValue}
    onChange={() => undefined}
  />
)

describe('StarRating', () => {
  it('shows the rating as text when it is read only', () => {
    render(<StarRating value={rating(3.5)} ariaLabel="Note" formatValue={formatValue} />)
    expect(screen.getByRole('img', { name: 'Note : 3.5 sur 5' })).toBeInTheDocument()
  })

  it('says when there is no rating yet', () => {
    render(<StarRating value={null} ariaLabel="Note" formatValue={formatValue} />)
    expect(screen.getByRole('img')).toHaveAccessibleName('Note : pas notée')
  })

  it('moves by half stars', () => {
    render(
      <StarRating
        value={rating(3)}
        ariaLabel="Ta note"
        formatValue={formatValue}
        onChange={() => undefined}
      />,
    )
    const slider = screen.getByRole('slider', { name: 'Ta note' })
    expect(slider).toHaveAttribute('step', '0.5')
    expect(slider).toHaveAttribute('min', '0.5')
    expect(slider).toHaveAttribute('max', '5')
    expect(slider).toHaveAttribute('aria-valuetext', '3 sur 5')
  })

  it('reports the new rating', () => {
    const onChange = vi.fn()
    render(
      <StarRating value={null} ariaLabel="Ta note" formatValue={formatValue} onChange={onChange} />,
    )
    expect(screen.getByRole('slider')).toHaveAttribute('aria-valuetext', 'pas notée')
    fireEvent.change(screen.getByRole('slider'), { target: { value: '4.5' } })
    expect(onChange).toHaveBeenCalledWith(4.5)
  })

  it('ignores a value that is not a rating', () => {
    const onChange = vi.fn()
    render(
      <StarRating value={null} ariaLabel="Ta note" formatValue={formatValue} onChange={onChange} />,
    )
    const slider = screen.getByRole('slider')
    slider.setAttribute('step', 'any')
    fireEvent.change(slider, { target: { value: '3.2' } })
    expect(onChange).not.toHaveBeenCalled()
  })

  it('gives a whole star on a tap, then half a star on the next one', async () => {
    const onChange = vi.fn()
    const { container, rerender } = render(
      <StarRating value={null} ariaLabel="Ta note" formatValue={formatValue} onChange={onChange} />,
    )
    const fourthStar = () => container.querySelectorAll('[data-star]')[3] as HTMLElement
    await userEvent.click(fourthStar())
    expect(onChange).toHaveBeenLastCalledWith(4)
    rerender(
      <StarRating
        value={rating(4)}
        ariaLabel="Ta note"
        formatValue={formatValue}
        onChange={onChange}
      />,
    )
    await userEvent.click(fourthStar())
    expect(onChange).toHaveBeenLastCalledWith(3.5)
  })

  it('has no accessibility violation', async () => {
    const { container } = render(
      <StarRating
        value={rating(2)}
        ariaLabel="Ta note"
        formatValue={formatValue}
        onChange={() => undefined}
      />,
    )
    expect(await axe(container)).toHaveNoViolations()
  })

  it('fills one star after the other, from the last one that was full', () => {
    const ranks = () =>
      [...container.querySelectorAll<HTMLElement>('[data-star]')].map((star) =>
        star.style.getPropertyValue('--star-rank'),
      )
    const { container, rerender } = render(rate(null))
    rerender(rate(3))
    expect(ranks()).toEqual(['0', '1', '2', '3', '4'])
    rerender(rate(5))
    expect(ranks()).toEqual(['0', '0', '0', '0', '1'])
  })

  it('is felt at each star', () => {
    render(
      <StarRating value={null} ariaLabel="Ta note" formatValue={formatValue} onChange={vi.fn()} />,
    )
    vi.mocked(vibrate).mockClear()
    fireEvent.change(screen.getByRole('slider'), { target: { value: '4.5' } })
    expect(vibrate).toHaveBeenCalledExactlyOnceWith('tap')
  })
})
