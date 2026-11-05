import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { Avatar } from './Avatar'

describe('Avatar', () => {
  it('shows the initial and names the player', () => {
    render(<Avatar name="Lucas" color="#de8a2e" />)
    expect(screen.getByRole('img', { name: 'Lucas' })).toHaveTextContent('L')
  })
})
