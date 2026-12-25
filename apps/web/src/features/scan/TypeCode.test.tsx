import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { axe } from 'vitest-axe'
import { withTexts } from '@/shared/test/withTexts'
import { TypeCode } from './TypeCode'
import { vibrate } from '@/shared/feedback/vibrations'

vi.mock('@/shared/feedback/vibrations')

function renderPage() {
  const onCode = vi.fn()
  const onBack = vi.fn()
  const page = render(withTexts(<TypeCode onCode={onCode} onBack={onBack} />))
  return { ...page, onCode, onBack }
}

const press = (name: string) => userEvent.click(screen.getByRole('button', { name }))

describe('TypeCode', () => {
  it('reads the code typed on its keys', async () => {
    const { onCode } = renderPage()
    await userEvent.type(screen.getByRole('textbox'), '200000')
    await press('0')
    await press('4')
    await press('Valider le code')
    expect(onCode).toHaveBeenCalledWith('00000020000004')
  })

  it('counts the digits and erases the last one', async () => {
    renderPage()
    await press('2')
    await press('0')
    await press('1')
    await press('Effacer le dernier chiffre')
    expect(screen.getByRole('textbox')).toHaveValue('20')
    expect(screen.getByText('2 chiffres sur 13')).toBeInTheDocument()
  })

  it('takes a code pasted or typed on a keyboard', async () => {
    const { onCode } = renderPage()
    await userEvent.type(screen.getByRole('textbox'), '2 000000 000015{Enter}')
    expect(onCode).toHaveBeenCalledWith('02000000000015')
  })

  it('says what is wrong until the next digit', async () => {
    const { onCode } = renderPage()
    await press('2')
    await press('Valider le code')
    expect(screen.getByRole('alert')).toHaveTextContent('Il faut 8 ou 13 chiffres')
    await press('0')
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
    expect(onCode).not.toHaveBeenCalled()
  })

  it('goes back', async () => {
    const { onBack } = renderPage()
    await press('Retour')
    expect(onBack).toHaveBeenCalledOnce()
  })

  it('is accessible', async () => {
    const { container } = renderPage()
    expect(await axe(container)).toHaveNoViolations()
  })

  it('is felt at each key, and harder when the code is wrong', async () => {
    renderPage()
    vi.mocked(vibrate).mockClear()
    await press('2')
    await press('0')
    await press('Effacer le dernier chiffre')
    expect(vi.mocked(vibrate).mock.calls).toEqual([['tap'], ['tap'], ['tap']])
    await press('Valider le code')
    expect(vibrate).toHaveBeenLastCalledWith('refused')
  })
})
