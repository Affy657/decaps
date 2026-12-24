import { createMemoryRouter } from 'react-router'
import { describe, expect, it, vi } from 'vitest'
import { onPageChange } from './pageChanges'

function openRouter() {
  const router = createMemoryRouter([
    { path: '/' },
    { path: '/collection' },
    { path: '/scan', lazy: () => Promise.reject(new Error('The file of this page is gone.')) },
  ])
  const listener = vi.fn()
  onPageChange(router, listener)
  return { router, listener }
}

describe('onPageChange', () => {
  it('tells that another page is open', async () => {
    const { router, listener } = openRouter()
    await router.navigate('/collection')
    expect(listener).toHaveBeenCalledExactlyOnceWith(false)
  })

  it('stays quiet when only the filters of the page change', async () => {
    const { router, listener } = openRouter()
    await router.navigate('/?layout=list')
    expect(listener).not.toHaveBeenCalled()
  })

  it('tells that a page could not open', async () => {
    const { router, listener } = openRouter()
    await router.navigate('/scan')
    expect(listener).toHaveBeenCalledExactlyOnceWith(true)
  })
})
