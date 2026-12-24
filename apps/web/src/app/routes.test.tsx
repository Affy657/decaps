import { render, screen } from '@testing-library/react'
import { createMemoryRouter, RouterProvider, type RouteObject } from 'react-router'
import { describe, expect, it, vi } from 'vitest'
import type { Language } from '@/shared/i18n/languages'
import { withApp } from '@/shared/test/withApp'
import { withTexts } from '@/shared/test/withTexts'
import { routes } from './routes'

function renderAt(path: string, language?: Language) {
  const router = createMemoryRouter(routes, { initialEntries: [path] })
  render(withApp(<RouterProvider router={router} />, language))
}

describe('routes', () => {
  it('sends an unknown address to the not found page', async () => {
    renderAt('/nowhere')
    expect(await screen.findByRole('heading', { name: 'Page introuvable' })).toBeInTheDocument()
  })

  it('keeps the same address in English', async () => {
    renderAt('/nowhere', 'en')
    expect(await screen.findByRole('heading', { name: 'Page not found' })).toBeInTheDocument()
  })

  it('leads to the collection', async () => {
    renderAt('/collection')
    expect(await screen.findByRole('heading', { name: '19 bières' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Collection' })).toHaveAttribute('aria-current', 'page')
    expect(screen.getByRole('link', { name: 'Scanner' })).toHaveAttribute('href', '/')
  })

  it.each(['/activity', '/friends', '/profile'])(
    'announces the screen to come at %s',
    async (path) => {
      renderAt(path)
      expect(await screen.findByRole('heading', { name: 'Cet écran arrive' })).toBeInTheDocument()
    },
  )

  it('replaces a crashed page with a way to reload', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => undefined)
    const crashing: RouteObject[] = [
      {
        ErrorBoundary: routes[0]?.ErrorBoundary ?? null,
        children: [
          {
            path: '/',
            Component: () => {
              throw new Error('Crash')
            },
          },
        ],
      },
    ]
    render(withTexts(<RouterProvider router={createMemoryRouter(crashing)} />))
    expect(await screen.findByRole('alert')).toHaveTextContent('Un problème est survenu')
    expect(screen.getByRole('button', { name: 'Recharger' })).toBeInTheDocument()
  })

  it('shows the component gallery in development', async () => {
    renderAt('/design')
    expect(await screen.findByRole('heading', { name: 'Clair' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Sombre' })).toBeInTheDocument()
  })
})
