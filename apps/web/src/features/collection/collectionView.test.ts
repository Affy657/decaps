import { describe, expect, it } from 'vitest'
import { DEFAULT_VIEW, parseView, serializeView, type CollectionView } from './collectionView'

describe('the view of the collection in the address', () => {
  it('writes the default choices too, so that they win over the remembered ones', () => {
    expect(serializeView(DEFAULT_VIEW).toString()).toBe('layout=cards&order=newest')
    expect(parseView(new URLSearchParams())).toEqual(DEFAULT_VIEW)
  })

  it('comes back as it was written', () => {
    const view: CollectionView = {
      layout: 'list',
      order: 'bestRated',
      filters: ['amber', 'bottle'],
      search: 'chimère & co',
    }
    expect(parseView(serializeView(view))).toEqual(view)
  })

  it('falls back on the remembered view', () => {
    const remembered: CollectionView = {
      layout: 'list',
      order: 'name',
      filters: [],
      search: null,
    }
    expect(parseView(new URLSearchParams('order=oldest'), remembered)).toEqual({
      ...remembered,
      order: 'oldest',
    })
  })

  it('tells an open search that is still empty from no search', () => {
    expect(parseView(serializeView({ ...DEFAULT_VIEW, search: '' })).search).toBe('')
    expect(parseView(new URLSearchParams()).search).toBeNull()
  })

  it('ignores what it does not know', () => {
    const params = new URLSearchParams('layout=wall&order=price&filters=pink,amber')
    expect(parseView(params)).toEqual({ ...DEFAULT_VIEW, filters: ['amber'] })
  })
})
