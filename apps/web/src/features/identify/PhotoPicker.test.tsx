import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { expect, it, vi } from 'vitest'
import { PhotoPicker } from './PhotoPicker'

it('opens the camera of the phone from its button', async () => {
  const open = vi.spyOn(HTMLInputElement.prototype, 'click')
  render(<PhotoPicker label="Prendre une photo" onPick={vi.fn()} />)
  await userEvent.click(screen.getByRole('button', { name: 'Prendre une photo' }))
  expect(screen.getByLabelText('Prendre une photo', { selector: 'input' })).toHaveAttribute(
    'capture',
    'environment',
  )
  expect(open).toHaveBeenCalledOnce()
})
