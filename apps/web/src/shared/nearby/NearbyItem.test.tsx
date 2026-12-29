import { act, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { axe } from 'vitest-axe'
import { NearbyItem } from './NearbyItem'
import { useIsDrawn } from './isDrawn'

type Notify = (target: Element, isIntersecting: boolean) => void

function Drawing({ name }: { readonly name: string }) {
  return (
    <a href="/" aria-label={name}>
      {useIsDrawn() ? 'drawn' : 'place'}
    </a>
  )
}

const FAR_PLACE = 300

type ListProps = { readonly names: readonly string[]; readonly place?: number }

function List({ names, place = FAR_PLACE }: ListProps) {
  return (
    <ul>
      {names.map((name) => (
        <NearbyItem key={name} name={name} place={place}>
          <Drawing name={name} />
        </NearbyItem>
      ))}
    </ul>
  )
}

const drawingOf = (name: string) => screen.getByRole('link', { name })
const itemOf = (name: string) => {
  const item = drawingOf(name).closest('li')
  if (item === null) throw new Error('The drawing is in no item.')
  return item
}

describe('NearbyItem', () => {
  let move: Notify
  const watched = new Set<Element>()

  beforeEach(() => {
    vi.stubGlobal(
      'IntersectionObserver',
      class {
        constructor(notify: (entries: unknown[]) => void) {
          move = (target, isIntersecting) => act(() => notify([{ target, isIntersecting }]))
        }
        observe = (item: Element) => watched.add(item)
        unobserve = (item: Element) => watched.delete(item)
      },
    )
  })

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('draws the first items at once', () => {
    render(<List names={['Pipeau']} place={0} />)
    expect(drawingOf('Pipeau')).toHaveTextContent('drawn')
  })

  it('keeps the place and the name of a far item, and draws it once it comes near', async () => {
    const { container } = render(<List names={['Sornette', 'Postiche']} />)
    expect(drawingOf('Sornette')).toHaveTextContent('place')
    expect(await axe(container)).toHaveNoViolations()
    move(itemOf('Sornette'), true)
    expect(drawingOf('Sornette')).toHaveTextContent('drawn')
    expect(drawingOf('Postiche')).toHaveTextContent('place')
  })

  it('leaves what is drawn when it goes away', () => {
    render(<List names={['Canular']} />)
    move(itemOf('Canular'), true)
    move(itemOf('Canular'), false)
    expect(drawingOf('Canular')).toHaveTextContent('drawn')
  })

  it('draws at once, on the way back, what was near when the screen was left', () => {
    const { unmount } = render(<List names={['Fariboles', 'Bobards']} />)
    move(itemOf('Bobards'), true)
    move(itemOf('Bobards'), false)
    move(itemOf('Fariboles'), true)
    unmount()
    expect(watched.size).toBe(0)
    render(<List names={['Fariboles', 'Bobards']} />)
    expect(drawingOf('Fariboles')).toHaveTextContent('drawn')
    expect(drawingOf('Bobards')).toHaveTextContent('place')
  })

  it('draws everything where the browser cannot tell what is near', () => {
    vi.stubGlobal('IntersectionObserver', undefined)
    render(<List names={['Songe Creux']} />)
    expect(drawingOf('Songe Creux')).toHaveTextContent('drawn')
  })
})
