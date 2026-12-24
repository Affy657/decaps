import { describe, expect, it } from 'vitest'
import { stagedFormats } from './stagedFormats'
import { formatWith } from './testBeers'

describe('stagedFormats', () => {
  it('goes from the smallest to the largest', () => {
    const staged = stagedFormats([formatWith('bottle75'), formatWith('bottle25')])
    expect(staged.map(({ format }) => format)).toEqual(['bottle25', 'bottle75'])
  })

  it('keeps the three largest', () => {
    const staged = stagedFormats([
      formatWith('bottle33'),
      formatWith('bottle25'),
      formatWith('can50'),
      formatWith('bottle75'),
    ])
    expect(staged.map(({ format }) => format)).toEqual(['bottle33', 'can50', 'bottle75'])
  })

  it('shows a smaller format smaller, in proportion', () => {
    const staged = stagedFormats([formatWith('magnum150'), formatWith('bottle75')])
    expect(staged.map(({ scale }) => scale)).toEqual([Math.cbrt(0.5), 1])
  })
})
