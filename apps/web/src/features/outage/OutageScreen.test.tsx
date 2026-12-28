import { onlineManager } from '@tanstack/react-query'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { axe } from 'vitest-axe'
import type { Problem } from '@/shared/api/problem'
import { stubApi } from '@/shared/test/answers'
import { withTexts } from '@/shared/test/withTexts'
import { OutageScreen } from './OutageScreen'

function open(problem: Problem) {
  const onRetry = vi.fn<() => void>()
  return { onRetry, ...render(withTexts(<OutageScreen problem={problem} onRetry={onRetry} />)) }
}

describe('OutageScreen', () => {
  it('tells apart no network, a silent server and anything else', () => {
    const { unmount } = open('offline')
    expect(screen.getByRole('alert')).toHaveTextContent('Pas de réseau')
    unmount()
    const { unmount: leave } = open('serverDown')
    expect(screen.getByRole('alert')).toHaveTextContent('Le serveur nous ignore')
    leave()
    open('unexpected')
    expect(screen.getByRole('alert')).toHaveTextContent(
      /renversé\s*Ça n’a pas marché. Réessaie dans un instant/,
    )
  })

  it('asks a phone that called too often to wait a little', () => {
    open('tooManyCalls')
    expect(screen.getByRole('alert')).toHaveTextContent(
      'Le serveur est tout essoufflé. Attends quelques secondes',
    )
  })

  it.each(['offline', 'serverDown', 'tooManyCalls'] as const)(
    'offers to try again when %s',
    async (problem) => {
      const { container, onRetry } = open(problem)
      expect(await axe(container)).toHaveNoViolations()
      await userEvent.click(screen.getByRole('button', { name: 'Réessayer' }))
      expect(onRetry).toHaveBeenCalledOnce()
    },
  )

  it('checks by itself when the browser says that there is no network', async () => {
    stubApi({ 'GET /health/ready': () => new Response(null, { status: 204 }) })
    onlineManager.setOnline(false)
    open('offline')
    await userEvent.click(screen.getByRole('button', { name: 'Réessayer' }))
    await waitFor(() => expect(onlineManager.isOnline()).toBe(true))
    vi.unstubAllGlobals()
  })
})
