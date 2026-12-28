import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createMemoryRouter, Link, RouterProvider } from 'react-router'
import { describe, expect, it } from 'vitest'
import { useListInSteps } from './useListInSteps'

function Places({ count }: { readonly count: number }) {
  const places = Array.from({ length: count }, (_, place) => place)
  const { listRef, shown, nextCount, showNext } = useListInSteps(places, 3)
  return (
    <>
      <Link to="/">Menu</Link>
      <ul ref={listRef}>
        {shown.map((place) => (
          <li key={place}>
            <button type="button">Place {place}</button>
          </li>
        ))}
      </ul>
      {nextCount > 0 && (
        <button type="button" onClick={showNext}>
          Next {nextCount}
        </button>
      )}
    </>
  )
}

function open(count: number, address = '/') {
  const router = createMemoryRouter([{ path: '/', element: <Places count={count} /> }], {
    initialEntries: [address],
  })
  render(<RouterProvider router={router} />)
  return router
}

const click = (name: string) => userEvent.click(screen.getByText(name))
const shownCount = () => screen.getAllByRole('listitem').length

describe('useListInSteps', () => {
  it('shows a step more each time, until the end', async () => {
    open(8)
    expect(shownCount()).toBe(3)
    await click('Next 3')
    expect(shownCount()).toBe(6)
    expect(screen.getByRole('button', { name: 'Place 3' })).toHaveFocus()
    await click('Next 2')
    expect(shownCount()).toBe(8)
    expect(screen.queryByText(/^Next/)).not.toBeInTheDocument()
  })

  it('keeps the length in the address, next to the rest', async () => {
    const router = open(8, '/?search=place')
    await click('Next 3')
    expect(router.state.location.search).toBe('?search=place&shown=6')
  })

  it('starts with the length of the address', () => {
    open(8, '/?shown=6')
    expect(shownCount()).toBe(6)
  })

  it.each(['abc', '-3'])('starts with one step when the address says %s', (length) => {
    open(8, `/?shown=${length}`)
    expect(shownCount()).toBe(3)
  })

  it('starts again from a link to the same page, and comes back to the length left', async () => {
    const router = open(8)
    await click('Next 3')
    await click('Menu')
    expect(shownCount()).toBe(3)
    await router.navigate(-1)
    await expect.poll(shownCount).toBe(6)
  })
})
