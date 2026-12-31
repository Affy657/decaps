import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { withTexts } from '@/shared/test/withTexts'
import { BeerFrame } from './BeerFrame'
import { BeerPicture } from './BeerPicture'

const ADDRESS = '/api/photos/pipeau/large'
const PIPEAU = {
  name: 'Pipeau',
  color: 'blonde',
  catalogPhoto: { small: '/api/photos/pipeau/small', large: ADDRESS },
} as const

describe('the photo of a beer', () => {
  it('does not hold the page back while it loads', () => {
    render(withTexts(<BeerPicture beer={PIPEAU} format="can50" />))
    expect(screen.getByRole('img', { name: /Pipeau/ })).toHaveAttribute('loading', 'lazy')
  })

  it('gives way to the silhouette when it does not load', () => {
    render(withTexts(<BeerPicture beer={PIPEAU} format="can50" />))
    fireEvent.error(screen.getByRole('img', { name: /Pipeau/ }))
    expect(screen.queryByRole('img', { name: /Pipeau/ })).not.toBeInTheDocument()
    expect(screen.getByText('P')).toBeInTheDocument()
  })

  it('asks for the photo again once the network is back', () => {
    render(withTexts(<BeerPicture beer={PIPEAU} format="can50" />))
    fireEvent.error(screen.getByRole('img', { name: /Pipeau/ }))
    fireEvent(window, new Event('online'))
    expect(screen.getByRole('img', { name: /Pipeau/ })).toHaveAttribute('src', ADDRESS)
  })

  it('gives way to the cap of the app when the format is not known', () => {
    const { container } = render(
      withTexts(
        <BeerPicture beer={{ name: 'Pipeau', color: null, catalogPhoto: null }} format={null} />,
      ),
    )
    expect(container).toHaveTextContent('Décaps')
    expect(screen.queryByText('P')).not.toBeInTheDocument()
  })

  it('gives way to a question mark while nobody found the beer', () => {
    const toFind = { ...PIPEAU, color: null, catalogPhoto: null, isToFind: true }
    const { container } = render(withTexts(<BeerPicture beer={toFind} format="can50" />))
    expect(container).toHaveTextContent('?')
    expect(screen.queryByText('P')).not.toBeInTheDocument()
  })

  it('gives way to the silhouette in a frame too', () => {
    const { container } = render(withTexts(<BeerFrame beer={PIPEAU} format="can50" />))
    const photo = container.querySelector('image')
    expect(photo).toHaveAttribute('href', PIPEAU.catalogPhoto.small)
    if (photo !== null) fireEvent.error(photo)
    expect(container.querySelector('image')).toBeNull()
    expect(screen.getByText('P')).toBeInTheDocument()
  })
})
