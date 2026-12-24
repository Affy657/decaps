import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { withTexts } from '@/shared/test/withTexts'
import { FormatTag } from './FormatTag'

describe('FormatTag', () => {
  it('names the format and its volume', () => {
    render(withTexts(<FormatTag format="magnum150" volumeCentiliters={150} />))
    expect(screen.getByText('150 cl')).toBeInTheDocument()
    expect(screen.getByText('Magnum')).toBeInTheDocument()
  })

  it('shows the volume alone when the format is unknown', () => {
    render(withTexts(<FormatTag format={null} volumeCentiliters={33} />))
    expect(screen.getByText('33 cl')).toBeInTheDocument()
  })

  it('shows nothing when it knows nothing', () => {
    const { container } = render(withTexts(<FormatTag format={null} volumeCentiliters={null} />))
    expect(container).toBeEmptyDOMElement()
  })
})
