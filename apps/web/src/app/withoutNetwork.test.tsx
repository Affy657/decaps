import { onlineManager } from '@tanstack/react-query'
import { render, screen, waitFor } from '@testing-library/react'
import { createMemoryRouter } from 'react-router'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { beerWith, collectionOf } from '@/features/collection/testBeers'
import { keepCopy } from '@/shared/api/copies'
import { createQueryClient } from '@/shared/api/queryClient'
import { heldAnswer, SAMPLE_PROFILE, stubApi, visitor } from '@/shared/test/answers'
import { withTexts } from '@/shared/test/withTexts'
import { App } from './App'
import { routes } from './routes'

const copyMember = () => {
  keepCopy('profile', SAMPLE_PROFILE)
  keepCopy('collection', { ...collectionOf(), beers: [beerWith()] })
}

function openAt(address: string) {
  const queryClient = createQueryClient()
  onlineManager.setOnline(isOnline)
  const router = createMemoryRouter(routes, { initialEntries: [address] })
  render(withTexts(<App queryClient={queryClient} router={router} onError={vi.fn()} />))
  return () => router.state.location.pathname
}

let isOnline = true
const beer = () => screen.findByRole('link', { name: /^Postiche/ })

describe('the app of a member whose phone kept a copy', () => {
  beforeEach(() => {
    isOnline = true
    vi.stubGlobal('scrollTo', vi.fn())
  })

  afterEach(() => {
    onlineManager.setOnline(true)
    vi.unstubAllGlobals()
    localStorage.clear()
  })

  it('opens on the collection without a network', async () => {
    isOnline = false
    copyMember()
    openAt('/app/collection')
    expect(await beer()).toBeInTheDocument()
    expect(screen.getByText(/^De mémoire/)).toBeInTheDocument()
  })

  it('opens a beer without a network', async () => {
    isOnline = false
    copyMember()
    openAt('/app/collection/postiche')
    expect(await screen.findByRole('heading', { name: 'Postiche' })).toBeInTheDocument()
  })

  it('shows the collection while a server that is hard to reach has not answered', async () => {
    const never = heldAnswer()
    stubApi({ 'GET /me': () => never.promise, 'GET /me/collection': () => never.promise })
    copyMember()
    openAt('/app/collection')
    expect(await beer()).toBeInTheDocument()
    expect(screen.queryByText(/^De mémoire/)).not.toBeInTheDocument()
  })

  it('leaves the collection and erases it once their session was closed elsewhere', async () => {
    stubApi({ 'GET /me': visitor, 'GET /me/collection': visitor, 'GET /me/strikes': visitor })
    copyMember()
    const path = openAt('/app/collection')
    await waitFor(() => expect(path()).toBe('/'))
    expect(localStorage.getItem('collection-copy')).toBeNull()
    expect(localStorage.getItem('profile-copy')).toBeNull()
  })
})
