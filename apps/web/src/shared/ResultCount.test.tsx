import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { axe } from 'vitest-axe'
import { withApp } from './test/withApp'
import { ResultCount } from './ResultCount'

const NOTHING = 'Nobody here'

describe('ResultCount', () => {
  it('stays silent, but ready to speak, until something is searched', () => {
    const { container } = render(withApp(<ResultCount count={null} nothing={NOTHING} />))
    expect(container.querySelector('[aria-live="polite"]')).toBeEmptyDOMElement()
  })

  it.each([
    [1, '1 résultat'],
    [12, '12 résultats'],
    [0, NOTHING],
  ])('says what a search finds: %i', async (count, words) => {
    const { container } = render(withApp(<ResultCount count={count} nothing={NOTHING} />))
    expect(screen.getByText(words)).toHaveAttribute('aria-live', 'polite')
    expect(await axe(container)).toHaveNoViolations()
  })
})
