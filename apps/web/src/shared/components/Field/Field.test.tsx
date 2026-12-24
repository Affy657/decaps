import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { axe } from 'vitest-axe'
import { Field } from './Field'

describe('Field', () => {
  it('links the label to the control', () => {
    render(<Field label="Username">{(control) => <input {...control} />}</Field>)
    expect(screen.getByLabelText('Username')).toBeInTheDocument()
  })

  it('describes the control with its hint', () => {
    render(
      <Field label="Username" hint="Visible to your friends">
        {(control) => <input {...control} />}
      </Field>,
    )
    expect(screen.getByLabelText('Username')).toHaveAccessibleDescription('Visible to your friends')
  })

  it('marks the control as invalid and shows the error instead of the hint', () => {
    render(
      <Field label="Username" hint="Visible to your friends" error="This username is already taken">
        {(control) => <input {...control} />}
      </Field>,
    )
    const input = screen.getByLabelText('Username')
    expect(input).toBeInvalid()
    expect(input).toHaveAccessibleDescription('This username is already taken')
    expect(screen.getByRole('alert')).toHaveTextContent('This username is already taken')
    expect(screen.queryByText('Visible to your friends')).not.toBeInTheDocument()
  })

  it('has no accessibility violation', async () => {
    const { container } = render(
      <Field label="Username" error="This username is already taken">
        {(control) => <input {...control} />}
      </Field>,
    )
    expect(await axe(container)).toHaveNoViolations()
  })
})
