import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { axe } from 'vitest-axe'
import { toRating, type Rating } from '../../domain/rating'
import { StarRating } from './StarRating'

const rating = (value: number) => toRating(value) as Rating
const formatValue = (value: Rating) => `${value} sur 5`

describe('StarRating', () => {
  it('shows the rating as text when it is read only', () => {
    render(<StarRating value={rating(3.5)} ariaLabel="Note" formatValue={formatValue} />)
    expect(screen.getByRole('img', { name: 'Note : 3.5 sur 5' })).toBeInTheDocument()
  })

  it('shows a missing rating without a value', () => {
    render(<StarRating value={null} ariaLabel="Note" formatValue={formatValue} />)
    expect(screen.getByRole('img')).toHaveAccessibleName('Note :')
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

  it('ignores a press before the stars are laid out', () => {
    const onChange = vi.fn()
    render(
      <StarRating value={null} ariaLabel="Ta note" formatValue={formatValue} onChange={onChange} />,
    )
    fireEvent.pointerDown(screen.getByRole('slider'), { clientX: 10 })
    expect(onChange).not.toHaveBeenCalled()
  })

  it('follows the finger by half stars', () => {
    const onChange = vi.fn()
    render(
      <StarRating
        value={rating(1)}
        ariaLabel="Ta note"
        formatValue={formatValue}
        onChange={onChange}
      />,
    )
    const stars = screen.getByRole('slider').parentElement as HTMLElement
    vi.spyOn(stars, 'getBoundingClientRect').mockReturnValue({ left: 0, width: 100 } as DOMRect)
    fireEvent.pointerDown(stars, { clientX: 72 })
    expect(onChange).toHaveBeenLastCalledWith(4)
    fireEvent.pointerMove(stars, { clientX: 95, buttons: 1 })
    expect(onChange).toHaveBeenLastCalledWith(5)
    fireEvent.pointerMove(stars, { clientX: 10, buttons: 0 })
    expect(onChange).toHaveBeenCalledTimes(2)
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
})
