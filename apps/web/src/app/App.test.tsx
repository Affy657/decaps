import { render, screen } from '@testing-library/react'
import { createBrowserRouter } from 'react-router'
import { describe, expect, it, vi } from 'vitest'
import { stubApi, visitor } from '@/shared/test/answers'
import { withTexts } from '@/shared/test/withTexts'
import { createQueryClient } from '@/shared/api/queryClient'
import { App } from './App'
import { routes } from './routes'

describe('App', () => {
  it('opens on the home, and wakes the server meanwhile', async () => {
    const requests = stubApi({ 'GET /me': visitor })
    const router = createBrowserRouter(routes)
    render(withTexts(<App queryClient={createQueryClient()} router={router} onError={vi.fn()} />))
    expect(await screen.findByRole('heading', { name: "Décaps'" })).toBeInTheDocument()
    expect(requests.map(({ route }) => route)).toContain('GET /health/ready')
  })
})
