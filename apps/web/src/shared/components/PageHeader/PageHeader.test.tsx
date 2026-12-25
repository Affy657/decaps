import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { axe } from 'vitest-axe'
import { PageHeader } from './PageHeader'

describe('PageHeader', () => {
  it('names the page between what comes first and what comes last', async () => {
    const { container } = render(
      <PageHeader title="Settings" start={<button type="button">Back</button>}>
        <button type="button">Share</button>
      </PageHeader>,
    )
    expect(screen.getByRole('heading', { name: 'Settings', level: 1 })).toBeInTheDocument()
    expect(screen.getAllByRole('button').map((button) => button.textContent)).toEqual([
      'Back',
      'Share',
    ])
    expect(await axe(container)).toHaveNoViolations()
  })

  it('says a detail next to the title, without making it part of the name', async () => {
    const { container } = render(<PageHeader title="2 beers" detail="3 formats" />)
    expect(screen.getByRole('heading', { name: '2 beers', level: 1 })).toBeInTheDocument()
    expect(screen.getByText('3 formats')).toBeInTheDocument()
    expect(await axe(container)).toHaveNoViolations()
  })
})
