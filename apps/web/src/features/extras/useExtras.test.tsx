import { act, renderHook, waitFor } from '@testing-library/react'
import type { ReactNode } from 'react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { toRating } from '@/shared/domain/rating'
import { heldAnswer, stubApi } from '@/shared/test/answers'
import { withApp } from '@/shared/test/withApp'
import { ownedExtra } from './testExtras'
import { useExtras, useKeepExtra, useRemoveExtra } from './useExtras'

const CITRON = ownedExtra('Citron')
const ORIGINAL = ownedExtra('Original')

const openShelf = () =>
  renderHook(() => ({ shelf: useExtras(), keep: useKeepExtra(), remove: useRemoveExtra() }), {
    wrapper: ({ children }: { readonly children: ReactNode }) => withApp(children),
  }).result

describe('useExtras', () => {
  afterEach(() => vi.unstubAllGlobals())

  it('does not let a slow reading hide a new rating', async () => {
    const reading = heldAnswer()
    stubApi({
      'GET /me/extras': () => reading.promise,
      'PUT /me/extras/Citron': () => Response.json([{ ...CITRON, rating: 4 }]),
    })
    const shelf = openShelf()
    act(() => shelf.current.keep.mutate({ id: 'Citron', rating: toRating(4), liked: false }))
    await waitFor(() => expect(shelf.current.shelf.data?.[0]?.rating).toBe(4))
    await act(async () => {
      reading.release(Response.json([CITRON]))
      await reading.promise
    })
    expect(shelf.current.shelf.data?.[0]?.rating).toBe(4)
  })

  it('shows only the last of two quick ratings', async () => {
    const first = heldAnswer()
    const answers = [() => first.promise, () => Response.json([{ ...CITRON, rating: 5 }])]
    stubApi({
      'GET /me/extras': () => Response.json([CITRON]),
      'PUT /me/extras/Citron': () => answers.shift()?.() ?? Response.error(),
    })
    const shelf = openShelf()
    await waitFor(() => expect(shelf.current.shelf.data).toHaveLength(1))
    const rate = (stars: number) =>
      act(() => shelf.current.keep.mutate({ id: 'Citron', rating: toRating(stars), liked: false }))
    rate(2)
    rate(5)
    await waitFor(() => expect(shelf.current.shelf.data?.[0]?.rating).toBe(5))
    first.release(Response.json([{ ...CITRON, rating: 2 }]))
    await waitFor(() => expect(answers).toHaveLength(0))
    expect(shelf.current.shelf.data?.[0]?.rating).toBe(5)
  })

  it('reads again after a rating then a removal that stopped a reading', async () => {
    const readings = [heldAnswer().promise, Response.json([])]
    const rating = heldAnswer()
    stubApi({
      'GET /me/extras': () => readings.shift() ?? Response.error(),
      'PUT /me/extras/Citron': () => rating.promise,
      'DELETE /me/extras/Original': () => new Response(null, { status: 204 }),
    })
    const shelf = openShelf()
    act(() => {
      shelf.current.keep.mutate({ id: 'Citron', rating: toRating(4), liked: false })
      shelf.current.remove.mutate('Original')
    })
    rating.release(Response.json([CITRON, ORIGINAL]))
    await waitFor(() => expect(shelf.current.shelf.data).toEqual([]))
  })

  it('reads again after a removal that stopped a reading', async () => {
    const reading = heldAnswer()
    const readings = [() => reading.promise, () => Response.json([ORIGINAL])]
    stubApi({
      'GET /me/extras': () => readings.shift()?.() ?? Response.error(),
      'DELETE /me/extras/Citron': () => new Response(null, { status: 204 }),
    })
    const shelf = openShelf()
    act(() => shelf.current.remove.mutate('Citron'))
    await waitFor(() =>
      expect(shelf.current.shelf.data?.map(({ extra }) => extra.id)).toEqual(['Original']),
    )
  })
})
