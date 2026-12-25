import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { axe } from 'vitest-axe'
import { toRating, type Rating } from '../../domain/rating'
import { StarRating } from './StarRating'

const formatValue = (value: Rating | null) => (value === null ? 'pas notée' : `${value} sur 5`)

describe('StarRating', () => {
  it('shows the rating as text', async () => {
    const { container } = render(
      <StarRating value={toRating(3.5)} ariaLabel="Note" formatValue={formatValue} />,
    )
    expect(screen.getByRole('img', { name: 'Note : 3.5 sur 5' })).toBeInTheDocument()
    expect(await axe(container)).toHaveNoViolations()
  })

  it('says when there is no rating yet', () => {
    render(<StarRating value={null} ariaLabel="Note" formatValue={formatValue} />)
    expect(screen.getByRole('img')).toHaveAccessibleName('Note : pas notée')
  })
})
