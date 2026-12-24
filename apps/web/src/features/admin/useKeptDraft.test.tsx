import { act, renderHook } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { createQueryClient } from '@/shared/api/queryClient'
import { withClient } from '@/shared/test/withApp'
import { useKeptDraft } from './useKeptDraft'

const MINUTE = 60_000

function openForm() {
  const wrapper = withClient(createQueryClient())
  return (saved: string) =>
    renderHook((start: string) => useKeptDraft('beer', start), { initialProps: saved, wrapper })
}

const typed = ({ result }: ReturnType<ReturnType<typeof openForm>>) => result.current[0]

describe('useKeptDraft', () => {
  beforeEach(() => {
    vi.useFakeTimers()
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('finds what I typed again, even after a long detour', () => {
    const open = openForm()
    const form = open('Canular')
    act(() => form.result.current[1]('Canular Rouge'))
    expect(typed(form)).toBe('Canular Rouge')
    form.unmount()
    vi.advanceTimersByTime(30 * MINUTE)
    expect(typed(open('Canular'))).toBe('Canular Rouge')
  })

  it('starts again from the beer once it has changed', () => {
    const form = openForm()('Canular')
    act(() => form.result.current[1]('Canular Rouge'))
    form.rerender('Canular Griotte')
    expect(typed(form)).toBe('Canular Griotte')
  })
})
