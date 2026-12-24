import { render } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { axe } from 'vitest-axe'
import { FoamBand } from './FoamBand'
import { FoamCollar } from './FoamCollar'
import { FoamEdge } from './FoamEdge'

describe('Foam', () => {
  it('is only a decoration, without any accessibility violation', async () => {
    const { container } = render(
      <>
        <FoamBand />
        <FoamCollar />
        <FoamEdge />
      </>,
    )
    expect(container.querySelectorAll('svg:not([aria-hidden="true"])')).toHaveLength(0)
    expect(await axe(container)).toHaveNoViolations()
  })
})
