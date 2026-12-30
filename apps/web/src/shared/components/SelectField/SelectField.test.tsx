import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { axe } from 'vitest-axe'
import { SelectField } from './SelectField'

const COLORS = ['blonde', 'amber'] as const

function renderColors(value: (typeof COLORS)[number] | null = null) {
  const onChange = vi.fn()
  const view = render(
    <SelectField
      label="Color"
      choices={COLORS}
      value={value}
      noneLabel="Unknown"
      nameOf={(color) => color.toUpperCase()}
      onChange={onChange}
    />,
  )
  return { ...view, onChange }
}

describe('SelectField', () => {
  it('shows the name of the choice', () => {
    renderColors('amber')
    expect(screen.getByLabelText('Color')).toHaveDisplayValue('AMBER')
  })

  it('gives the choice that is picked', async () => {
    const { onChange } = renderColors()
    await userEvent.selectOptions(screen.getByLabelText('Color'), 'BLONDE')
    expect(onChange).toHaveBeenCalledExactlyOnceWith('blonde')
  })

  it('has no empty answer when none is named', () => {
    render(
      <SelectField
        label="Color"
        choices={COLORS}
        value="blonde"
        nameOf={(color) => color}
        onChange={vi.fn()}
      />,
    )
    expect(screen.getAllByRole('option')).toHaveLength(COLORS.length)
  })

  it('gives nothing when the choice is taken back', async () => {
    const { onChange } = renderColors('amber')
    await userEvent.selectOptions(screen.getByLabelText('Color'), 'Unknown')
    expect(onChange).toHaveBeenCalledExactlyOnceWith(null)
  })

  it('has no accessibility violation', async () => {
    const { container } = renderColors()
    expect(await axe(container)).toHaveNoViolations()
  })
})
