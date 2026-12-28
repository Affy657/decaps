import { act, renderHook } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { useListSearch } from './useListSearch'

const listOf = (count: number) => Array.from({ length: count }, (_, place) => `Léo${place}`)
const nameOf = (name: string) => name

describe('useListSearch', () => {
  it('offers no search in a list that is read at a glance', () => {
    const { result } = renderHook(() => useListSearch(listOf(12), nameOf))
    expect(result.current.isLong).toBe(false)
    expect(result.current.found).toHaveLength(12)
  })

  it('finds an item of a long list by a part of its name, without its accents', () => {
    const { result } = renderHook(() => useListSearch([...listOf(12), 'Zoé'], nameOf))
    expect(result.current.isLong).toBe(true)
    expect(result.current.found).toHaveLength(13)
    act(() => result.current.setSearch(' ZOE '))
    expect(result.current.found).toEqual(['Zoé'])
  })

  it('forgets the search when the list becomes short, since its field is gone', () => {
    const { result, rerender } = renderHook(({ count }) => useListSearch(listOf(count), nameOf), {
      initialProps: { count: 13 },
    })
    act(() => result.current.setSearch('Léo12'))
    rerender({ count: 12 })
    expect(result.current.found).toHaveLength(12)
  })
})
