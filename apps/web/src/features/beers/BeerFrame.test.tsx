import type { ReactNode } from 'react'
import { render } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { withTexts } from '@/shared/test/withTexts'
import { BeerFrame } from './BeerFrame'
import { BeerPicture } from './BeerPicture'

const OWN_PHOTO = '/api/me/collection/canular/photo'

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
    show: (beer: string, photo: string | null) => (
      <BeerFrame name={beer} photo={photo} color={null} format="bottle33" />
    ),
  },
  {
    name: 'BeerPicture',
    show: (beer: string, photo: string | null) => (
      <BeerPicture name={beer} photo={photo} format="bottle33" />
    ),
  },
])('$name', ({ show }) => {
  it('prefers the photo of the catalog to the one of the member', () => {
    expect(photoIn(show('Canular Cerise', OWN_PHOTO))).toContain('canular-cerise-bottle33')
  })

  it('shows the photo of the member until the catalog has one', () => {
    expect(photoIn(show('Bobard Ambré', OWN_PHOTO))).toBe(OWN_PHOTO)
  })

  it('shows a cap without any photo', () => {
    expect(photoIn(show('Bobard Ambré', null))).toBeUndefined()
  })
})
