import { render, screen } from '@testing-library/react'
import type { ReactElement } from 'react'
import { describe, expect, it } from 'vitest'
import { axe } from 'vitest-axe'
import { withTexts } from '@/shared/test/withTexts'
import { GhostBadge } from './GhostBadge'
import { GhostButton } from './GhostButton'
import { GhostLine } from './GhostLine'
import { Ghosts } from './Ghosts'

const show = (ghosts: ReactElement) => render(withTexts(ghosts))

describe('Ghosts', () => {
  it('says that the page loads, without reading its shapes', async () => {
    const { container } = show(
      <Ghosts>
        <span>Shape</span>
        <GhostLine />
        <GhostBadge />
        <GhostButton />
        <GhostButton shape="round" />
        <GhostButton shape="chip" />
      </Ghosts>,
    )
    expect(screen.getByRole('status')).toHaveTextContent('Chargement')
    expect(screen.getByText('Shape').closest('[aria-hidden]')).not.toBeNull()
    expect(await axe(container)).toHaveNoViolations()
  })

  it('says what loads when the page has words for it', () => {
    show(<Ghosts text="Ta collection arrive.">{null}</Ghosts>)
    expect(screen.getByRole('status')).toHaveTextContent('Ta collection arrive.')
  })
})
