import { act, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { describe, expect, it, vi } from 'vitest'
import { withTexts } from '@/shared/test/withTexts'
import { SeriesShelves } from './SeriesShelves'

vi.mock('@/features/map/BreweriesInSight', () => {
  throw new Error('This file did not arrive.')
})

const BREWERY = {
  id: 'factice',
  name: 'Brasserie Factice',
  mine: [],
} as unknown as NonNullable<Parameters<typeof SeriesShelves>[0]['breweries']>[number]

describe('SeriesShelves', () => {
  it('stays open without the small map when its file does not arrive', async () => {
    render(
      withTexts(
        <MemoryRouter>
          <SeriesShelves crates={[]} breweries={[BREWERY]} />
        </MemoryRouter>,
      ),
    )
    await act(() => vi.dynamicImportSettled())
    expect(screen.getByRole('heading', { name: /Carte des brasseries/ })).toBeVisible()
  })
})
