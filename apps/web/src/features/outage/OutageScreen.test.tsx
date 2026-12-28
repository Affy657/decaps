import { onlineManager } from '@tanstack/react-query'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { axe } from 'vitest-axe'
import type { Problem } from '@/shared/api/problem'
import { endAnimation } from '@/shared/test/animation'
import { stubApi } from '@/shared/test/answers'
import { withRouter } from '@/shared/test/withRouter'
import { withTexts } from '@/shared/test/withTexts'
import { OutageScreen } from './OutageScreen'

function open(problem: Problem) {
  const onRetry = vi.fn<() => void>()
  const { router, screen: page } = withRouter(<OutageScreen problem={problem} onRetry={onRetry} />)
  return { onRetry, path: () => router.state.location.pathname, ...render(withTexts(page)) }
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

  it.each(['Jouer en attendant', 'Capsule mal serrée'])(
    'drops the cap with "%s", then opens the game',
    async (name) => {
      const { path } = open('offline')
      await userEvent.click(screen.getByRole('button', { name }))
      expect(path()).toBe('/')
      endAnimation(screen.getByRole('button', { name: 'Capsule mal serrée' }))
      await waitFor(() => expect(path()).toBe('/app/game'))
    },
  )

  it('only offers to play when the network is missing', () => {
    open('serverDown')
    expect(screen.getAllByRole('button')).toHaveLength(1)
  })
})
