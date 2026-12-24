import { render, screen } from '@testing-library/react'
import { expect, it, vi } from 'vitest'
import { stubApi, visitor } from '@/shared/test/answers'
import { withTexts } from '@/shared/test/withTexts'
import { App } from './App'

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
  render(withTexts(<App onError={onError} />))
  expect(await screen.findByRole('button', { name: 'Recharger' })).toBeInTheDocument()
  expect(onError).toHaveBeenCalledExactlyOnceWith(failure)
})
