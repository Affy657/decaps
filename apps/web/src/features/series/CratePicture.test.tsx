import { render } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { CratePicture } from './CratePicture'

describe('CratePicture', () => {
  it('stays empty until an album is complete', () => {
    const { container } = render(<CratePicture isFilled={false} />)
    expect(container.querySelector('.crate')).toBeInTheDocument()
    expect(container.querySelector('.bottle')).toBeNull()
  })

  it('holds three bottles once an album is complete', () => {
    const { container } = render(<CratePicture isFilled />)
    expect(container.querySelectorAll('.bottle')).toHaveLength(3)
  })
})
