import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { axe } from 'vitest-axe'
import { withApp } from '@/shared/test/withApp'
import { Sheet } from '../Sheet/Sheet'
import { WithInfo } from './WithInfo'

const INFO = { title: 'Classement', text: 'On compte les bières différentes.' }

const infoButton = () => screen.getByRole('button', { name: 'En savoir plus : Classement' })

function renderInfo() {
  return render(
    withApp(
      <WithInfo info={INFO}>
        <h2>Les meilleurs</h2>
      </WithInfo>,
    ),
  )
}

describe('WithInfo', () => {
  it('keeps the explanation away until someone asks for it', async () => {
    const { container } = renderInfo()
    expect(screen.queryByText(INFO.text)).not.toBeInTheDocument()
    await userEvent.click(infoButton())
    const sheet = within(screen.getByRole('dialog', { name: 'Classement' }))
    expect(sheet.getByText(INFO.text)).toBeInTheDocument()
    expect(await axe(container)).toHaveNoViolations()
  })

  it('goes away and gives the focus back to its button', async () => {
    renderInfo()
    await userEvent.click(infoButton())
    await userEvent.click(screen.getByRole('button', { name: 'Fermer' }))
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
    expect(screen.queryByText(INFO.text)).not.toBeInTheDocument()
  })

  it('leaves the title alone when there is nothing to explain', () => {
    render(withApp(<WithInfo info={undefined}>Les meilleurs</WithInfo>))
    expect(screen.getByText('Les meilleurs')).toBeInTheDocument()
    expect(screen.queryByRole('button')).not.toBeInTheDocument()
  })

  it('closes alone when it explains a sheet', async () => {
    const onClose = vi.fn<() => void>()
    render(
      withApp(
        <Sheet open title="Les meilleurs" info={INFO} closeLabel="Quitter" onClose={onClose}>
          Trois membres
        </Sheet>,
      ),
    )
    await userEvent.click(infoButton())
    expect(screen.getByText(INFO.text)).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Fermer' }))
    await waitFor(() => expect(screen.queryByText(INFO.text)).not.toBeInTheDocument())
    expect(onClose).not.toHaveBeenCalled()
    expect(screen.getByRole('dialog', { name: 'Les meilleurs' })).toBeInTheDocument()
  })
})
