import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { App } from './App'

describe('App', () => {
  it('opens on the scanner', async () => {
    render(<App />)
    expect(await screen.findByRole('button', { name: 'Lancer la caméra' })).toBeInTheDocument()
  })
})
