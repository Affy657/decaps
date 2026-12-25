import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { axe } from 'vitest-axe'
import { withTexts } from '@/shared/test/withTexts'
import { TasteBars } from './TasteBars'

const PROFILE = { members: 12, bitter: 3.4, sweet: 2.6, sour: 1, fruity: null, roasted: 5 }

describe('TasteBars', () => {
  it('shows the average of each flavor and how many members noted it', async () => {
    const { container } = render(withTexts(<TasteBars profile={PROFILE} />))
    expect(screen.getByRole('heading', { name: 'Goût' })).toBeInTheDocument()
    expect(screen.getByRole('img', { name: 'Noté par 12 membres' })).toHaveTextContent('12')
    expect(screen.getByRole('progressbar', { name: 'Amère' })).toHaveValue(68)
    expect(screen.getByRole('progressbar', { name: 'Grillée' })).toHaveValue(100)
    expect(await axe(container)).toHaveNoViolations()
  })

  it('leaves out a flavor that nobody noted', () => {
    render(withTexts(<TasteBars profile={PROFILE} />))
    expect(screen.queryByText('Fruitée')).not.toBeInTheDocument()
  })
})
