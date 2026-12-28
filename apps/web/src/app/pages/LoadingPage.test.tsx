import { act, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { axe } from 'vitest-axe'
import { withTexts } from '@/shared/test/withTexts'
import { LoadingPage } from './LoadingPage'

describe('LoadingPage', () => {
  afterEach(() => vi.useRealTimers())

  it('says that it is loading', async () => {
    const { container } = render(withTexts(<LoadingPage />))
    expect(screen.getByRole('status', { name: 'Chargement' })).toHaveTextContent(
      'Chaque nouvelle bière te donne une capsule',
    )
    expect(await axe(container)).toHaveNoViolations()
  })

  it('says why only when it takes time', () => {
    vi.useFakeTimers()
    render(withTexts(<LoadingPage />))
    act(() => {
      vi.advanceTimersByTime(2900)
    })
    expect(screen.getByRole('status')).not.toHaveTextContent('Le serveur se réveille')
    act(() => {
      vi.advanceTimersByTime(100)
    })
    expect(screen.getByRole('status')).toHaveTextContent(/^Le serveur se réveille/)
  })
})
