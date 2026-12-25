import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { axe } from 'vitest-axe'
import { SearchField } from './SearchField'

describe('SearchField', () => {
  it('puts the keyboard of the phone away once the search is confirmed', async () => {
    render(<SearchField focused label="Chercher" value="rou" onChange={vi.fn()} />)
    expect(screen.getByRole('searchbox')).toHaveFocus()
    await userEvent.keyboard('{Enter}')
    expect(screen.getByRole('searchbox')).not.toHaveFocus()
  })

  it('tells what is typed', async () => {
    const onChange = vi.fn()
    render(<SearchField label="Find a beer" value="" onChange={onChange} />)
    await userEvent.type(screen.getByRole('searchbox', { name: 'Find a beer' }), 'a')
    expect(onChange).toHaveBeenCalledWith('a')
  })

  it('takes the focus only when it is asked to', () => {
    const { rerender } = render(<SearchField label="Find a beer" value="" onChange={vi.fn()} />)
    expect(screen.getByRole('searchbox')).not.toHaveFocus()
    rerender(<SearchField key="asked" focused label="Find a beer" value="" onChange={vi.fn()} />)
    expect(screen.getByRole('searchbox')).toHaveFocus()
  })

  it('closes with its button or with the Escape key', async () => {
    const onClose = vi.fn()
    render(
      <SearchField
        focused
        label="Find a beer"
        value="red"
        onChange={vi.fn()}
        close={{ label: 'Close the search', onClose }}
      />,
    )
    await userEvent.click(screen.getByRole('button', { name: 'Close the search' }))
    await userEvent.type(screen.getByRole('searchbox'), '{Escape}')
    expect(onClose).toHaveBeenCalledTimes(2)
  })

  it('has no accessibility violation', async () => {
    const { container } = render(
      <SearchField
        label="Find a beer"
        value="red"
        onChange={vi.fn()}
        close={{ label: 'Close the search', onClose: vi.fn() }}
      />,
    )
    expect(await axe(container)).toHaveNoViolations()
  })
})
