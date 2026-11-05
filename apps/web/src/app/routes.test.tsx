import { render, screen } from '@testing-library/react'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { describe, expect, it } from 'vitest'
import { routes } from './routes'

function renderAt(path: string) {
  render(<RouterProvider router={createMemoryRouter(routes, { initialEntries: [path] })} />)
}

describe('routes', () => {
  it('sends an unknown address to the not found page', async () => {
    renderAt('/nulle-part')
    expect(await screen.findByRole('heading', { name: 'Page introuvable' })).toBeInTheDocument()
  })

  it('shows the component gallery in development', async () => {
    renderAt('/design')
    expect(await screen.findByRole('heading', { name: 'Clair' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Sombre' })).toBeInTheDocument()
  })
})
