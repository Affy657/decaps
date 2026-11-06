import { render, screen } from '@testing-library/react'
import { createMemoryRouter, RouterProvider, type RouteObject } from 'react-router'
import { describe, expect, it, vi } from 'vitest'
import { routes } from './routes'

function renderAt(path: string) {
  render(<RouterProvider router={createMemoryRouter(routes, { initialEntries: [path] })} />)
}

describe('routes', () => {
  it('sends an unknown address to the not found page', async () => {
    renderAt('/nulle-part')
    expect(await screen.findByRole('heading', { name: 'Page introuvable' })).toBeInTheDocument()
  })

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
    render(<RouterProvider router={createMemoryRouter(crashing)} />)
    expect(await screen.findByRole('alert')).toHaveTextContent('Un problème est survenu')
    expect(screen.getByRole('button', { name: 'Recharger' })).toBeInTheDocument()
  })

  it('shows the component gallery in development', async () => {
    renderAt('/design')
    expect(await screen.findByRole('heading', { name: 'Clair' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Sombre' })).toBeInTheDocument()
  })
})
