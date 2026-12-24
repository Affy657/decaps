import { render, screen } from '@testing-library/react'
import { createBrowserRouter } from 'react-router'
import { expect, it, vi } from 'vitest'
import { stubApi, visitor } from '@/shared/test/answers'
import { withTexts } from '@/shared/test/withTexts'
import { createQueryClient } from '@/shared/api/queryClient'
import { App } from './App'
import { routes } from './routes'

const failure = new Error('The home is broken.')

vi.mock('@/features/account/HomePage', () => ({
  HomePage: () => {
    throw failure
  },
}))

it('reports the error that brings the error page', async () => {
  vi.spyOn(console, 'error').mockImplementation(() => undefined)
  stubApi({ 'GET /me': visitor })
  const onError = vi.fn()
  const router = createBrowserRouter(routes)
  render(withTexts(<App queryClient={createQueryClient()} router={router} onError={onError} />))
  expect(await screen.findByRole('button', { name: 'Recharger' })).toBeInTheDocument()
  expect(onError).toHaveBeenCalledExactlyOnceWith(failure)
})
