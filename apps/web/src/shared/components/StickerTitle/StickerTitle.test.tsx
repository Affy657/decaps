import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { axe } from 'vitest-axe'
import { StickerTitle } from './StickerTitle'

describe('StickerTitle', () => {
  it('is the title of the screen, without any accessibility violation', async () => {
    const { container } = render(<StickerTitle>New beer</StickerTitle>)
    expect(screen.getByRole('heading', { level: 1, name: 'New beer' })).toBeInTheDocument()
    expect(await axe(container)).toHaveNoViolations()
  })
})
