import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { axe } from 'vitest-axe'
import { withRouter } from '@/shared/test/withRouter'
import { SectionTabs } from './SectionTabs'

const TABS = [
  { to: '/crates', name: 'Crates' },
  { to: '/map', name: 'Map' },
]

function openTabs() {
  const { router, screen: page } = withRouter(
    <SectionTabs ariaLabel="Series" tabs={TABS} />,
    '/map',
  )
  return { router, ...render(page) }
}

describe('SectionTabs', () => {
  it('names the sections and says which one is open', async () => {
    const { container } = openTabs()
    expect(screen.getByRole('navigation', { name: 'Series' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Map' })).toHaveAttribute('aria-current', 'page')
    expect(screen.getByRole('link', { name: 'Crates' })).not.toHaveAttribute('aria-current')
    expect(await axe(container)).toHaveNoViolations()
  })

  it('takes the place of the open section, so that going back leaves them all', async () => {
    const { router } = openTabs()
    await userEvent.click(screen.getByRole('link', { name: 'Crates' }))
    expect(router.state.location.pathname).toBe('/crates')
    expect(router.state.historyAction).toBe('REPLACE')
  })
})
