import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { axe } from 'vitest-axe'
import { withTexts } from '@/shared/test/withTexts'
import { LoadingPage } from './LoadingPage'

describe('LoadingPage', () => {
  it('says that it is loading, and why it can take time', async () => {
    const { container } = render(withTexts(<LoadingPage />))
    expect(screen.getByRole('status', { name: 'Chargement' })).toHaveTextContent(
      'Le serveur se réveille',
    )
    expect(await axe(container)).toHaveNoViolations()
  })
})
