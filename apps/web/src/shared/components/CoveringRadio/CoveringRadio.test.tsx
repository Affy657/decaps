import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { expect, it, vi } from 'vitest'
import { axe } from 'vitest-axe'
import { CoveringRadio } from './CoveringRadio'

it('is a real radio button, named by the answer that it covers', async () => {
  const onChange = vi.fn()
  const { container } = render(
    <label>
      <CoveringRadio name="format" checked={false} onChange={onChange} />
      33 cl
    </label>,
  )
  await userEvent.click(screen.getByRole('radio', { name: '33 cl' }))
  expect(onChange).toHaveBeenCalledOnce()
  expect(await axe(container)).toHaveNoViolations()
})
