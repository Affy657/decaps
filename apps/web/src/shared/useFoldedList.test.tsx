import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { useFoldedList } from './useFoldedList'

type FoldedProps = { readonly names: readonly string[]; readonly areLinks?: boolean }

function Folded({ names, areLinks = false }: FoldedProps) {
  const { shown, hiddenCount, listRef, unfold } = useFoldedList(names, 2)
  return (
    <>
      <ul ref={listRef}>
        {shown.map((name) => (
          <li key={name} tabIndex={-1}>
            {areLinks ? <a href="#top">{name}</a> : name}
          </li>
        ))}
      </ul>
      {hiddenCount > 0 && (
        <button type="button" onClick={unfold}>
          {hiddenCount}
        </button>
      )}
    </>
  )
}

const namesShown = () => screen.getAllByRole('listitem').map(({ textContent }) => textContent)

describe('useFoldedList', () => {
  it('shows a list whole when it holds within the limit', () => {
    render(<Folded names={['Lucas', 'Manon']} />)
    expect(namesShown()).toEqual(['Lucas', 'Manon'])
    expect(screen.queryByRole('button')).not.toBeInTheDocument()
  })

  it('hides what is over the limit until asked, then leads to the first item it hid', async () => {
    render(<Folded names={['Lucas', 'Manon', 'Zoé', 'Hugo']} />)
    expect(namesShown()).toEqual(['Lucas', 'Manon'])
    await userEvent.click(screen.getByRole('button', { name: '2' }))
    expect(namesShown()).toEqual(['Lucas', 'Manon', 'Zoé', 'Hugo'])
    expect(screen.getByText('Zoé')).toHaveFocus()
    expect(screen.queryByRole('button')).not.toBeInTheDocument()
  })

  it('leads to the link of the first item it hid', async () => {
    render(<Folded areLinks names={['Lucas', 'Manon', 'Zoé']} />)
    await userEvent.click(screen.getByRole('button', { name: '1' }))
    expect(screen.getByRole('link', { name: 'Zoé' })).toHaveFocus()
  })
})
