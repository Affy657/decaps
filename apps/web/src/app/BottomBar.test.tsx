import { render, screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { withApp } from '@/shared/test/withApp'
import { withRouter } from '@/shared/test/withRouter'
import { BottomBar } from './BottomBar'

function openBar(address: string) {
  render(withApp(withRouter(<BottomBar />, address).screen))
  return within(screen.getByRole('navigation', { name: 'Navigation' }))
}

describe('BottomBar', () => {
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
})
