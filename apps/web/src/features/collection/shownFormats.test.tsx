import { act, renderHook } from '@testing-library/react'
import type { ReactNode } from 'react'
import { MemoryRouter, useLocation } from 'react-router'
import { describe, expect, it } from 'vitest'
import { useFormatsOnStage } from './shownFormats'

const COLLECTION_BEHIND = { collection: '?color=amber' }

const inApp = ({ children }: { readonly children: ReactNode }) => (
  <MemoryRouter
    initialEntries={[{ pathname: '/app/collection/canular', state: COLLECTION_BEHIND }]}
  >
    {children}
  </MemoryRouter>
)

describe('useFormatsOnStage', () => {
  it('keeps the filters of the collection behind when another format is shown', () => {
    const { result } = renderHook(
      () => ({
        onStage: useFormatsOnStage([{ format: 'bottle33' }, { format: 'can50' }]),
        location: useLocation(),
      }),
      { wrapper: inApp },
    )
    act(() => result.current.onStage.onChoose('can50'))
    expect(result.current.onStage.shown?.format).toBe('can50')
    expect(result.current.location).toMatchObject({
      search: '?format=can50',
      state: COLLECTION_BEHIND,
    })
  })
})
