import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'
import { describe, expect, it, vi } from 'vitest'
import { axe } from 'vitest-axe'
import { withTexts } from '@/shared/test/withTexts'
import { SearchField } from './SearchField'

const MONTS = ['3 Monts IPA', '3 Monts Triple', 'Pipeau']

function Searching({ onClose = vi.fn() }: { readonly onClose?: () => void }) {
  const [typed, setTyped] = useState('')
  return (
    <>
      <SearchField
        focused
        label="Find a beer"
        value={typed}
        names={MONTS}
        onChange={setTyped}
        close={{ label: 'Close the search', onClose }}
      />
      <p>Elsewhere</p>
    </>
  )
}

const suggestions = () =>
  within(screen.getByRole('list', { name: 'Suggestions' }))
    .getAllByRole('button')
    .map((button) => button.getAttribute('aria-label'))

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

  it('suggests how to go on, and writes what is chosen', async () => {
    render(withTexts(<Searching />))
    expect(screen.queryByRole('list')).not.toBeInTheDocument()
    await userEvent.keyboard('3')
    expect(suggestions()).toEqual([
      '3 Monts, 2 résultats',
      '3 Monts IPA, 1 résultat',
      '3 Monts Triple, 1 résultat',
    ])
    await userEvent.click(screen.getByRole('button', { name: /^3 Monts, / }))
    expect(screen.getByRole('searchbox')).toHaveValue('3 Monts')
    expect(screen.getByRole('searchbox')).not.toHaveFocus()
    expect(screen.queryByRole('list')).not.toBeInTheDocument()
  })

  it('suggests the rest once the field is touched again', async () => {
    render(withTexts(<Searching />))
    await userEvent.keyboard('3')
    await userEvent.click(screen.getByRole('button', { name: /^3 Monts, / }))
    await userEvent.click(screen.getByRole('searchbox'))
    expect(suggestions()).toEqual(['3 Monts IPA, 1 résultat', '3 Monts Triple, 1 résultat'])
  })

  it('reaches the suggestions with the keyboard', async () => {
    render(withTexts(<Searching />))
    await userEvent.keyboard('3')
    await userEvent.tab()
    await userEvent.tab()
    expect(screen.getByRole('button', { name: /^3 Monts, / })).toHaveFocus()
    await userEvent.keyboard('{Enter}')
    expect(screen.getByRole('searchbox')).toHaveValue('3 Monts')
  })

  it('puts the suggestions away before the search with the Escape key', async () => {
    const onClose = vi.fn()
    render(withTexts(<Searching onClose={onClose} />))
    await userEvent.keyboard('3{Escape}')
    expect(screen.queryByRole('list')).not.toBeInTheDocument()
    expect(onClose).not.toHaveBeenCalled()
    await userEvent.keyboard('{Escape}')
    expect(onClose).toHaveBeenCalledOnce()
  })

  it('closes the search at once with the Escape key when nothing is suggested', async () => {
    const onClose = vi.fn()
    render(withTexts(<Searching onClose={onClose} />))
    await userEvent.keyboard('Pipeau{Escape}')
    expect(onClose).toHaveBeenCalledOnce()
  })

  it.each([
    ['the search is confirmed', () => userEvent.keyboard('{Enter}')],
    ['the page is touched', () => userEvent.click(screen.getByText('Elsewhere'))],
  ])('puts the suggestions away once %s', async (_, leave) => {
    render(withTexts(<Searching />))
    await userEvent.keyboard('3')
    await leave()
    expect(screen.queryByRole('list')).not.toBeInTheDocument()
  })

  it('has no accessibility violation with suggestions', async () => {
    const { container } = render(withTexts(<Searching />))
    await userEvent.keyboard('3')
    expect(await axe(container)).toHaveNoViolations()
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
