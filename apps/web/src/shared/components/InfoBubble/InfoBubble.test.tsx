import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { axe } from 'vitest-axe'
import { InfoBubble } from './InfoBubble'

const TEXT = 'On compte les bières différentes.'

function renderBubble() {
  return render(
    <>
      <InfoBubble ariaLabel="À propos : Classement" text={TEXT}>
        <h2>Classement</h2>
      </InfoBubble>
      <p>Ailleurs</p>
    </>,
  )
}

const infoButton = () => screen.getByRole('button', { name: 'À propos : Classement' })

describe('InfoBubble', () => {
  it('keeps the explanation away until someone asks for it', async () => {
    const { container } = renderBubble()
    expect(screen.queryByText(TEXT)).not.toBeInTheDocument()
    expect(infoButton()).toHaveAttribute('aria-expanded', 'false')
    await userEvent.click(infoButton())
    expect(screen.getByText(TEXT)).toBeInTheDocument()
    expect(infoButton()).toHaveAttribute('aria-expanded', 'true')
    expect(await axe(container)).toHaveNoViolations()
  })

  it.each([
    ['a second tap', async () => userEvent.click(infoButton())],
    ['a tap elsewhere', async () => userEvent.click(screen.getByText('Ailleurs'))],
    ['Escape', async () => userEvent.keyboard('{Escape}')],
  ])('goes away with %s', async (_, leave) => {
    renderBubble()
    await userEvent.click(infoButton())
    await leave()
    expect(screen.queryByText(TEXT)).not.toBeInTheDocument()
  })

  it('comes into view when it opens under the bottom bar', async () => {
    const scrolled = vi.spyOn(Element.prototype, 'scrollIntoView')
    renderBubble()
    await userEvent.click(infoButton())
    expect(scrolled).toHaveBeenCalledExactlyOnceWith({ block: 'nearest' })
    expect(scrolled.mock.contexts).toEqual([screen.getByText(TEXT)])
  })

  it('stays when the tap is on the explanation', async () => {
    renderBubble()
    await userEvent.click(infoButton())
    await userEvent.click(screen.getByText(TEXT))
    expect(screen.getByText(TEXT)).toBeInTheDocument()
  })

  it('keeps Escape for itself, so that the sheet around it stays open', async () => {
    renderBubble()
    await userEvent.click(infoButton())
    const pressed = new KeyboardEvent('keydown', { key: 'Escape', cancelable: true, bubbles: true })
    infoButton().dispatchEvent(pressed)
    expect(pressed.defaultPrevented).toBe(true)
  })
})
