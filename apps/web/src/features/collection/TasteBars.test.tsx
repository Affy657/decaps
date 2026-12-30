import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { axe } from 'vitest-axe'
import { withTexts } from '@/shared/test/withTexts'
import { TasteBars } from './TasteBars'

const PROFILE = { members: 12, bitter: 3.4, sweet: 2.6, sour: 1, fruity: null, roasted: 5 }

describe('TasteBars', () => {
  it('shows the average of each flavor and how many members noted it', async () => {
    const { container } = render(withTexts(<TasteBars profile={PROFILE} isExplained={false} />))
    expect(screen.getByRole('list', { name: 'Goût, noté par 12 membres' })).toBeInTheDocument()
    const bitter = screen.getByRole('progressbar', { name: 'Amère' })
    expect(bitter).toHaveValue(68)
    expect(bitter).toHaveAttribute('aria-valuetext', '3,4 sur 5')
    expect(screen.getByText('3,4')).toBeInTheDocument()
    expect(screen.getByRole('progressbar', { name: 'Grillée' })).toHaveValue(100)
    expect(screen.queryByRole('button')).not.toBeInTheDocument()
    expect(await axe(container)).toHaveNoViolations()
  })

  it('leaves out a flavor that nobody noted', () => {
    render(withTexts(<TasteBars profile={PROFILE} isExplained={false} />))
    expect(screen.queryByText('Fruitée')).not.toBeInTheDocument()
  })
})
