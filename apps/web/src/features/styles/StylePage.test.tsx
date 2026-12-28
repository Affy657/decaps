import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { axe } from 'vitest-axe'
import { collectionOf, ownedBeer } from '@/features/collection/testBeers'
import type { OwnedBeer } from '@/shared/api/client'
import { BEER_STYLES } from '@/shared/domain/beer'
import { keepLanguageChoice } from '@/shared/i18n/languages'
import { PATHS, stylePath } from '@/shared/paths'
import { refusal, stubApi } from '@/shared/test/answers'
import { withApp } from '@/shared/test/withApp'
import { openStyle } from './openStyle'
import { StylePage } from './StylePage'

const collect = (...beers: OwnedBeer[]) =>
  stubApi({ 'GET /me/collection': () => Response.json(collectionOf(...beers)) })

function openGuide(style: string) {
  const router = createMemoryRouter(
    [
      { path: PATHS.collection, element: 'My collection' },
      { path: stylePath(':style'), loader: openStyle, Component: StylePage },
    ],
    { initialEntries: [stylePath(style)] },
  )
  return { router, ...render(withApp(<RouterProvider router={router} />)) }
}

const myBeers = () => within(screen.getByRole('region', { name: 'Tes bières' }))

describe('StylePage', () => {
  beforeEach(() => keepLanguageChoice('fr'))
  afterEach(() => vi.unstubAllGlobals())

  it('tells what the style is and where it comes from', async () => {
    collect()
    const { container } = openGuide('ipa')
    expect(await screen.findByRole('heading', { name: 'IPA', level: 1 })).toBeInTheDocument()
    expect(
      within(screen.getByRole('region', { name: 'Ce que c’est' })).getByText(/India Pale Ale/),
    ).toBeInTheDocument()
    expect(
      within(screen.getByRole('region', { name: 'D’où ça vient' })).getByText(/Angleterre/),
    ).toBeInTheDocument()
    expect(await axe(container)).toHaveNoViolations()
  })

  it('shows my beers of this style only, and leads to them in my collection', async () => {
    collect(
      ownedBeer({ id: 'pipeau', name: 'Pipeau', style: 'ipa' }),
      ownedBeer({ id: 'postiche', name: 'Postiche', style: 'lager' }),
      ownedBeer({ id: 'canular', name: 'Canular', style: null }),
    )
    openGuide('ipa')
    await screen.findByText('1 bière')
    const links = myBeers().getAllByRole('link')
    expect(links.map((link) => link.getAttribute('href'))).toEqual([
      '/app/collection/pipeau',
      '/app/collection?filters=ipa',
    ])
    expect(links[1]).toHaveTextContent('Voir dans ma collection')
  })

  it('shows only the six latest of a long list', async () => {
    collect(
      ...Array.from({ length: 40 }, (_, day) =>
        ownedBeer({
          id: `beer-${day}`,
          style: 'ipa',
          addedAt: new Date(Date.UTC(2026, 10, day + 1)).toISOString(),
        }),
      ),
    )
    openGuide('ipa')
    await screen.findByText('40 bières')
    const beers = within(myBeers().getByRole('list')).getAllByRole('link')
    expect(beers.map((beer) => beer.getAttribute('href'))).toEqual(
      [39, 38, 37, 36, 35, 34].map((day) => `/app/collection/beer-${day}`),
    )
  })

  it('says that I have none, without a link to an empty collection', async () => {
    collect(ownedBeer({ style: 'lager' }))
    openGuide('ipa')
    expect(await screen.findByText('Tu n’en as pas dans ta collection.')).toBeInTheDocument()
    expect(myBeers().queryByRole('link')).not.toBeInTheDocument()
  })

  it('tells the style even when my collection did not arrive', async () => {
    const answers = [refusal(400, 'unexpected')()]
    stubApi({
      'GET /me/collection': () =>
        answers.shift() ?? Response.json(collectionOf(ownedBeer({ style: 'ipa' }))),
    })
    openGuide('ipa')
    await userEvent.click(await screen.findByRole('button', { name: 'Réessayer' }))
    expect(await screen.findByText('1 bière')).toBeInTheDocument()
    expect(screen.getByRole('region', { name: 'Ce que c’est' })).toBeInTheDocument()
  })

  it('leads to every other style', async () => {
    collect()
    openGuide('ipa')
    const others = within(await screen.findByRole('region', { name: 'Les autres styles' }))
    expect(others.getAllByRole('link').map((link) => link.getAttribute('href'))).toEqual(
      BEER_STYLES.filter((style) => style !== 'ipa').map(stylePath),
    )
    await userEvent.click(others.getByRole('link', { name: 'Stout' }))
    expect(await screen.findByRole('heading', { name: 'Stout', level: 1 })).toHaveFocus()
    expect(screen.queryByRole('link', { name: 'Stout' })).not.toBeInTheDocument()
  })

  it('goes back to my collection when it is the first screen opened', async () => {
    collect()
    const { router } = openGuide('ipa')
    await userEvent.click(await screen.findByRole('button', { name: 'Retour' }))
    expect(router.state.location.pathname).toBe(PATHS.collection)
  })

  it('opens my collection in place of a style that does not exist', async () => {
    collect()
    const { router } = openGuide('soda')
    expect(await screen.findByText('My collection')).toBeInTheDocument()
    expect(router.state.location.pathname).toBe(PATHS.collection)
  })
})
