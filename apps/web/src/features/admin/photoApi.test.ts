import { afterEach, describe, expect, it, vi } from 'vitest'
import { formOf } from '@/features/identify/additionApi'
import { redraw } from '@/features/identify/shrinkPhoto'
import { apiClient } from '@/shared/api/client'
import { replaceCatalogPhoto } from './photoApi'

vi.mock('@/features/identify/shrinkPhoto')

const PICKED = new File(['picked'], 'canular.webp', { type: 'image/webp' })

describe('replaceCatalogPhoto', () => {
  afterEach(() => {
    vi.restoreAllMocks()
    vi.resetAllMocks()
  })

  it('sends the photo in the two heights of the catalog', async () => {
    const put = vi.spyOn(apiClient, 'PUT').mockResolvedValue({ response: new Response() })
    vi.mocked(redraw).mockImplementation((_, sizeOf) => {
      const { width, height } = sizeOf({ width: 1000, height: 2000 })
      return Promise.resolve(new Blob([`${width}x${height}`]))
    })
    await replaceCatalogPhoto('canular', 'can50', PICKED)
    const [path, sent] = (put.mock.lastCall ?? []) as unknown as [
      string,
      { readonly body: Record<'small' | 'large', Blob> },
    ]
    expect(path).toBe('/admin/beers/{beer}/formats/{format}/photo')
    expect(sent).toMatchObject({
      params: { path: { beer: 'canular', format: 'can50' } },
      bodySerializer: formOf,
    })
    const { small, large } = sent.body
    expect([await small.text(), await large.text()]).toEqual(['160x320', '480x960'])
  })

  it('refuses a file that is not a photo', async () => {
    vi.mocked(redraw).mockRejectedValue(new Error('not a photo'))
    await expect(replaceCatalogPhoto('canular', 'can50', PICKED)).rejects.toMatchObject({
      code: 'invalidPhoto',
    })
  })
})
