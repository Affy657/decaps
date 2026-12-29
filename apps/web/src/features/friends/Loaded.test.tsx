import type { UseQueryResult } from '@tanstack/react-query'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { ApiError } from '@/shared/api/errors'
import { withApp } from '@/shared/test/withApp'
import { removeVibrator, stubVibrator } from '@/shared/test/vibrator'
import { Loaded } from './Loaded'

const PAUSED = { data: undefined, error: null, isPaused: true } as UseQueryResult<string>

const queryWith = (facts: Partial<UseQueryResult<string>>) =>
  ({
    data: 'Lucas',
    dataUpdatedAt: Date.now(),
    error: null,
    isPaused: false,
    refetch: vi.fn(),
    ...facts,
  }) as UseQueryResult<string>

const nameIn = (query: UseQueryResult<string>) => (
  <Loaded query={query} loading={<p>Loading</p>}>
    {(name) => <p>{name}</p>}
  </Loaded>
)

const nameInside = (outside: UseQueryResult<string>, inside: UseQueryResult<string>) => (
  <Loaded query={outside} loading={<p>Loading</p>}>
    {() => nameIn(inside)}
  </Loaded>
)

const offlineList = () =>
  withApp(
    <Loaded query={{ ...PAUSED }} loading={<p>Loading</p>}>
      {(name) => name}
    </Loaded>,
  )

describe('Loaded', () => {
  afterEach(removeVibrator)

  it('is felt once when there is no network, even if the screen is drawn again', () => {
    const vibrator = stubVibrator()
    const { rerender } = render(offlineList())
    expect(screen.getByRole('alert')).toBeInTheDocument()
    rerender(offlineList())
    rerender(offlineList())
    expect(vibrator).toHaveBeenCalledOnce()
  })

  it('says nothing more than the server when it answers', () => {
    render(withApp(nameIn(queryWith({}))))
    expect(screen.getByText('Lucas')).toBeInTheDocument()
    expect(screen.queryByText(/De mémoire/)).toBeNull()
  })

  it('shows what the phone remembers, says so, and asks the server again', async () => {
    const refetch = vi.fn()
    render(withApp(nameIn(queryWith({ error: new Error('Unreachable'), refetch }))))
    expect(screen.getByText('Lucas')).toBeInTheDocument()
    expect(screen.getByText(/De mémoire/)).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Réessayer' }))
    expect(refetch).toHaveBeenCalledOnce()
  })

  it.each([
    ['both lists', { isPaused: true }],
    ['the inside list alone', {}],
  ])('says it once when %s come from memory', (_lists, outside) => {
    render(withApp(nameInside(queryWith(outside), queryWith({ isPaused: true }))))
    expect(screen.getAllByText(/De mémoire/)).toHaveLength(1)
  })

  it('no longer shows what the server says is gone', () => {
    render(withApp(nameIn(queryWith({ error: new ApiError(404, 'unknownBeer') }))))
    expect(screen.queryByText('Lucas')).toBeNull()
    expect(screen.getByRole('alert')).toBeInTheDocument()
  })
})
