import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { axe } from 'vitest-axe'
import { Field } from './Field'

describe('Field', () => {
  it('links the label to the control', () => {
    render(<Field label="Pseudo">{(control) => <input {...control} />}</Field>)
    expect(screen.getByLabelText('Pseudo')).toBeInTheDocument()
  })

  it('describes the control with its hint', () => {
    render(
      <Field label="Pseudo" hint="Visible par tes potes">
        {(control) => <input {...control} />}
      </Field>,
    )
    expect(screen.getByLabelText('Pseudo')).toHaveAccessibleDescription('Visible par tes potes')
  })

  it('marks the control as invalid and shows the error instead of the hint', () => {
    render(
      <Field label="Pseudo" hint="Visible par tes potes" error="Ce pseudo est déjà pris">
        {(control) => <input {...control} />}
      </Field>,
    )
    const input = screen.getByLabelText('Pseudo')
    expect(input).toBeInvalid()
    expect(input).toHaveAccessibleDescription('Ce pseudo est déjà pris')
    expect(screen.queryByText('Visible par tes potes')).not.toBeInTheDocument()
  })

  it('has no accessibility violation', async () => {
    const { container } = render(
      <Field label="Pseudo" error="Ce pseudo est déjà pris">
        {(control) => <input {...control} />}
      </Field>,
    )
    expect(await axe(container)).toHaveNoViolations()
  })
})
