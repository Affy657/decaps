import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { withTexts } from '@/shared/test/withTexts'
import { App } from './App'

describe('App', () => {
  it('opens on the scanner', async () => {
    render(withTexts(<App />))
    expect(await screen.findByRole('button', { name: 'Lancer la caméra' })).toBeInTheDocument()
  })
})
