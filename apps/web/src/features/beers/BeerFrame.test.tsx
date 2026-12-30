import type { ReactNode } from 'react'
import { render } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { withTexts } from '@/shared/test/withTexts'
import { BeerFrame } from './BeerFrame'
import type { PicturedBeer } from './beerPhotos'
import { BeerPicture } from './BeerPicture'

type UncoloredBeer = Omit<PicturedBeer, 'color'>

const OWN_PHOTO = '/api/me/collection/canular/formats/bottle33/photo'
const OWN_PHOTOS = [{ format: 'bottle33' as const, address: OWN_PHOTO }]
const CATALOG_PHOTO = { small: '/api/photos/canular/small', large: '/api/photos/canular/large' }

const photoIn = (element: ReactNode) => {
  const { container } = render(withTexts(element))
  return (
    container.querySelector('image')?.getAttribute('href') ??
    container.querySelector('img')?.getAttribute('src')
  )
}

describe.each([
  {
    name: 'BeerFrame',
    size: 'small' as const,
    show: (beer: UncoloredBeer) => <BeerFrame beer={{ ...beer, color: null }} format="bottle33" />,
  },
  {
    name: 'BeerPicture',
    size: 'large' as const,
    show: (beer: UncoloredBeer) => (
      <BeerPicture beer={{ ...beer, color: null }} format="bottle33" />
    ),
  },
])('$name', ({ show, size }) => {
  it('shows the photo of the catalog, in the size of its place', () => {
    const beer = { name: 'Canular Cerise', ownPhotos: OWN_PHOTOS, catalogPhoto: CATALOG_PHOTO }
    expect(photoIn(show(beer))).toBe(CATALOG_PHOTO[size])
  })

  it.each([
    ['the catalog', { catalogPhotos: [{ format: 'can50' as const, ...CATALOG_PHOTO }] }],
    ['the member', { ownPhotos: [{ format: 'can50' as const, address: OWN_PHOTO }] }],
  ])('never shows the photo that %s has of another format', (_, photos) => {
    const beer = { name: 'Bobard Ambré', catalogPhoto: CATALOG_PHOTO, catalogPhotos: [], ...photos }
    const { container } = render(withTexts(show(beer)))
    expect(container.querySelector('image, img')).toBeNull()
    expect(container).toHaveTextContent('BA')
  })

  it('shows the photo that the catalog has of the format', () => {
    const catalogPhotos = [
      { format: 'can50' as const, small: '/can', large: '/can' },
      { format: 'bottle33' as const, ...CATALOG_PHOTO },
    ]
    const beer = { name: 'Bobard Ambré', catalogPhoto: null, catalogPhotos }
    expect(photoIn(show(beer))).toBe(CATALOG_PHOTO[size])
  })

  it('shows the drawing of an invented beer', () => {
    const beer = { name: 'Canular Cerise', ownPhotos: OWN_PHOTOS, catalogPhoto: null }
    expect(photoIn(show(beer))).toContain('canular-cerise-bottle33')
  })

  it('shows the photo of the member until the catalog has one', () => {
    const beer = { name: 'Bobard Ambré', ownPhotos: OWN_PHOTOS, catalogPhoto: null }
    expect(photoIn(show(beer))).toBe(OWN_PHOTO)
  })

  it('shows the silhouette of the format without any photo', () => {
    const beer = { name: 'Bobard Ambré', catalogPhoto: null }
    const { container } = render(withTexts(show(beer)))
    expect(container.querySelector('image, img')).toBeNull()
    expect(container).toHaveTextContent('BA')
  })
})

describe('BeerFrame', () => {
  it('stands a cut-out photo whole, even for a beer without a color', () => {
    const beer = { name: 'Bobard Ambré', color: null, catalogPhoto: CATALOG_PHOTO }
    const { container } = render(withTexts(<BeerFrame beer={beer} format="bottle33" />))
    expect(container.querySelector('image')).toHaveAttribute('preserveAspectRatio', 'xMidYMid meet')
  })

  it('shows the cap of the app for a beer whose format nobody knows', () => {
    const beer = { name: 'Bobard Ambré', color: 'amber', catalogPhoto: null } as const
    const { container } = render(withTexts(<BeerFrame beer={beer} format={null} />))
    expect(container).toHaveTextContent('Décaps')
  })

  it.each([
    ['a cut-out photo', { catalogPhoto: CATALOG_PHOTO }],
    ['the photo of a member', { ownPhotos: OWN_PHOTOS, catalogPhoto: null }],
    ['no photo', { catalogPhoto: null }],
  ])('stacks a frame behind %s for each other format, two at most', (_, photos) => {
    const beer = { name: 'Bobard Ambré', color: 'amber', ...photos } as const
    const framesBehind = (formatCount?: number) =>
      render(
        withTexts(<BeerFrame beer={beer} format="bottle33" formatCount={formatCount} />),
      ).container.querySelectorAll('.behind').length
    expect([undefined, 1, 2, 3, 10].map(framesBehind)).toEqual([0, 0, 1, 2, 2])
  })

  it('fills the frame with the photo of the member', () => {
    const beer = { name: 'Bobard Ambré', color: null, ownPhotos: OWN_PHOTOS, catalogPhoto: null }
    const { container } = render(withTexts(<BeerFrame beer={beer} format="bottle33" />))
    expect(container.querySelector('image')).toHaveAttribute(
      'preserveAspectRatio',
      'xMidYMid slice',
    )
  })
})
