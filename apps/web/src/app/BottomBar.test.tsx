import { render, screen, waitFor, within } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { stubApi } from '@/shared/test/answers'
import { withApp } from '@/shared/test/withApp'
import { withRouter } from '@/shared/test/withRouter'
import { BottomBar } from './BottomBar'

const counting = (count: number) =>
  stubApi({ 'GET /me/notifications/new': () => Response.json({ count }) })

function openBar(address: string) {
  render(withApp(withRouter(<BottomBar />, address).screen))
  return within(screen.getByRole('navigation', { name: 'Navigation' }))
}

describe('BottomBar', () => {
  beforeEach(() => {
    counting(0)
  })
  afterEach(() => vi.unstubAllGlobals())

  it('leads to the collection, the series, the scan, the friends and the profile', () => {
    const links = openBar('/app/collection').getAllByRole('link')
    expect(links.map((link) => [link.textContent, link.getAttribute('href')])).toEqual([
      ['Collection', '/app/collection'],
      ['Séries', '/app/series'],
      ['Scanner', '/app/scan'],
      ['Amis', '/app/activity'],
      ['Profil', '/app/profile'],
    ])
  })

  it.each([
    ['/app/collection', 'Collection'],
    ['/app/collection/postiche', 'Collection'],
    ['/app/series', 'Séries'],
    ['/app/breweries', 'Séries'],
    ['/app/map', 'Séries'],
    ['/app/wishes', 'Séries'],
    ['/app/activity', 'Amis'],
    ['/app/friends', 'Amis'],
    ['/app/profile', 'Profil'],
  ])('shows on %s that the member is in "%s"', (address, name) => {
    const current = openBar(address)
      .getAllByRole('link')
      .filter((link) => link.hasAttribute('aria-current'))
    expect(current.map((link) => link.textContent)).toEqual([name])
  })

  it('marks the profile, and it alone, while notifications are new', async () => {
    counting(3)
    const bar = openBar('/app/collection')
    const mark = await bar.findByRole('img', { name: 'Notifications, 3 nouvelles' })
    expect(mark.closest('a')).toHaveAttribute('href', '/app/profile')
    expect(bar.getAllByRole('img')).toEqual([mark])
  })

  it('marks nothing once all is seen', async () => {
    const requests = counting(0)
    const bar = openBar('/app/collection')
    await waitFor(() => expect(requests).toHaveLength(1))
    expect(bar.queryByRole('img')).not.toBeInTheDocument()
  })
})
