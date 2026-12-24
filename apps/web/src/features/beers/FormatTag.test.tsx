import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { withTexts } from '@/shared/test/withTexts'
import { FormatTag } from './FormatTag'

describe('FormatTag', () => {
  it('names the format and its volume', () => {
    render(withTexts(<FormatTag format="magnum150" />))
    expect(screen.getByText('1,5 L')).toBeInTheDocument()
    expect(screen.getByText('Magnum')).toBeInTheDocument()
  })
})
