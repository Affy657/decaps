import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'

export const clickButton = async (name: string) =>
  userEvent.click(await screen.findByRole('button', { name }))
