import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { useFoldedList } from './useFoldedList'

type FoldedProps = { readonly names: readonly string[]; readonly item?: 'a' | 'button' | 'span' }

function Folded({ names, item: Item = 'span' }: FoldedProps) {
  const { shown, hiddenCount, listRef, unfold } = useFoldedList(names, 2)
  return (
    <>
      <ul ref={listRef}>
        {shown.map((name) => (
          <li key={name} tabIndex={-1}>
            <Item {...(Item === 'a' && { href: '#top' })}>{name}</Item>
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
    expect(screen.getAllByRole('listitem')[2]).toHaveFocus()
    expect(screen.queryByRole('button')).not.toBeInTheDocument()
  })

  it.each([
    ['a', 'link'],
    ['button', 'button'],
  ] as const)('leads to the %s of the first item it hid', async (item, role) => {
    render(<Folded item={item} names={['Lucas', 'Manon', 'Zoé']} />)
    await userEvent.click(screen.getByRole('button', { name: '1' }))
    expect(screen.getByRole(role, { name: 'Zoé' })).toHaveFocus()
  })
})
