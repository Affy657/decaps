import { render, renderHook, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { en } from './en'
import { TextsProvider } from './TextsProvider'
import { useTexts } from './useTexts'

function CloseLabel() {
  return <p>{useTexts().common.close}</p>
}

describe('useTexts', () => {
  it('gives the texts of the current language', () => {
    render(
      <TextsProvider texts={en}>
        <CloseLabel />
      </TextsProvider>,
    )
    expect(screen.getByText('Close')).toBeInTheDocument()
  })

  it('refuses to guess a language outside the provider', () => {
    vi.spyOn(console, 'error').mockImplementation(() => undefined)
    expect(() => renderHook(useTexts)).toThrow('TextsProvider')
  })
})
