import { afterEach, describe, expect, it, vi } from 'vitest'
import { apiClient } from '@/shared/api/client'
import type { Gtin } from '@/shared/domain/gtin'
import { stubApi } from '@/shared/test/answers'
import {
  addBeer,
  addExtra,
  findLookAlikes,
  formOf,
  searchBeers,
  type Addition,
} from './additionApi'

const CODE = '02000000000909' as Gtin
const PHOTO = new Blob(['photo'], { type: 'image/webp' })
const ADDITION: Omit<Addition, 'beer'> = {
  scanId: '019b4f00-0000-7000-8000-000000000001',
  gtin: CODE,
  photo: PHOTO,
  backPhoto: null,
  format: 'bottle33',
  variant: null,
  alcoholByVolume: null,
  origin: null,
}

describe('additionApi', () => {
  afterEach(() => {
    vi.restoreAllMocks()
    vi.unstubAllGlobals()
  })

  it('asks the catalog for the beers that match', async () => {
    const beers = [{ id: 'canular', name: 'Canular Cerise', color: 'red' }]
    stubApi({ 'GET /beers': () => Response.json(beers) })
    expect(await searchBeers('canu', null, CODE)).toEqual(beers)
  })

  it('says whether the beer has alcohol when it is known', async () => {
    stubApi({ 'GET /beers': () => Response.json([]) })
    await searchBeers('canu', true, CODE)
    await findLookAlikes('canu', false, CODE)
    await searchBeers('canu', null, CODE)
    const addresses = vi.mocked(fetch).mock.calls.map(([request]) => new Request(request).url)
    expect(addresses.map((url) => new URL(url).searchParams.get('alcoholFree'))).toEqual([
      'true',
      'false',
      null,
    ])
    expect(addresses.map((url) => new URL(url).searchParams.get('code'))).toEqual([
      CODE,
      CODE,
      CODE,
    ])
  })

  it('asks for the whole brand under a name, and only for the look-alikes before it adds a beer', async () => {
    stubApi({ 'GET /beers': () => Response.json([]) })
    await searchBeers('canu', null, CODE)
    await findLookAlikes('canu', null, CODE)
    const addresses = vi.mocked(fetch).mock.calls.map(([request]) => new Request(request).url)
    expect(addresses.map((url) => new URL(url).searchParams.get('wholeBrand'))).toEqual([
      'true',
      null,
    ])
  })

  it('sends an addition without its question when the catalog cannot be searched', async () => {
    const beers = [{ id: 'canular', name: 'Canular Cerise', color: 'red' }]
    stubApi({ 'GET /beers': () => Response.json(beers) })
    expect(await findLookAlikes('canu', null, CODE)).toEqual(beers)
    stubApi({ 'GET /beers': () => new Response(null, { status: 500 }) })
    expect(await findLookAlikes('canu', null, CODE)).toEqual([])
  })

  it('waits five seconds for the look-alikes at most', async () => {
    const timeout = vi.spyOn(AbortSignal, 'timeout')
    stubApi({ 'GET /beers': () => Response.json([]) })
    await findLookAlikes('canu', null, CODE)
    expect(timeout).toHaveBeenCalledWith(5000)
  })

  it('sends an energy drink next to its photo', async () => {
    const response = new Response()
    const post = vi
      .spyOn(apiClient, 'POST')
      .mockResolvedValue({ data: { outcome: 'pack' }, response })
    const extra = {
      gtin: ADDITION.gtin,
      photo: PHOTO,
      format: 'slimCan25',
      name: 'Turbo Mouette',
    } as const
    expect(await addExtra(extra)).toEqual({ outcome: 'pack' })
    expect(post).toHaveBeenCalledWith('/me/extras', {
      body: extra,
      bodySerializer: formOf,
      fetch: expect.any(Function),
    })
  })

  it.each([{ name: 'Canular Cerise' }, { beerId: 'canular' }])(
    'sends %o next to the photo',
    async (beer) => {
      const response = new Response()
      const post = vi
        .spyOn(apiClient, 'POST')
        .mockResolvedValue({ data: { outcome: 'pack' }, response })
      expect(await addBeer({ ...ADDITION, beer })).toEqual({ outcome: 'pack' })
      expect(post).toHaveBeenCalledWith('/codes', {
        body: { ...ADDITION, ...beer },
        bodySerializer: formOf,
        fetch: expect.any(Function),
      })
    },
  )

  it('leaves a minute to send the photo on a slow network', async () => {
    const timeout = vi.spyOn(AbortSignal, 'timeout')
    vi.stubGlobal(
      'fetch',
      vi.fn(() => Promise.resolve(Response.json({ outcome: 'pack' }))),
    )
    await addBeer({ ...ADDITION, beer: { beerId: 'canular' } })
    expect(timeout).toHaveBeenCalledWith(60_000)
  })

  it('writes a form whose photo is a file', () => {
    const form = formOf({ photo: PHOTO, name: 'Canular Cerise', beerId: null })
    expect(form.get('photo')).toMatchObject({ type: 'image/webp', size: PHOTO.size })
    expect(form.get('name')).toBe('Canular Cerise')
    expect(form.has('beerId')).toBe(false)
  })
})
