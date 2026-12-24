import { render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { stubApi, visitor } from '@/shared/test/answers'
import { withTexts } from '@/shared/test/withTexts'
import { App } from './App'

describe('App', () => {
  it('opens on the home', async () => {
    stubApi({ 'GET /me': visitor })
    render(withTexts(<App onError={vi.fn()} />))
    expect(await screen.findByRole('heading', { name: "Décaps'" })).toBeInTheDocument()
  })
})
