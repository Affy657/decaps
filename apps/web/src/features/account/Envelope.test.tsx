import { fireEvent, render } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { vibrate } from '@/shared/feedback/vibrations'
import { withTexts } from '@/shared/test/withTexts'
import { Envelope } from './Envelope'
import styles from './Envelope.module.css'

vi.mock('@/shared/feedback/vibrations')

const envelopeIn = (container: HTMLElement) => {
  const envelope = container.querySelector(`.${styles['envelope']}`)
  if (envelope === null) throw new Error('There is no envelope.')
  return envelope
}

describe('Envelope', () => {
  it('lies still until it is touched', () => {
    const { container } = render(withTexts(<Envelope />))
    expect(envelopeIn(container)).not.toHaveClass(styles['shaken'] ?? '')
  })

  it('shakes under the finger, every time', () => {
    const { container } = render(withTexts(<Envelope />))
    fireEvent.click(envelopeIn(container))
    const shaken = envelopeIn(container)
    expect(shaken).toHaveClass(styles['shaken'] ?? '')
    expect(vibrate).toHaveBeenCalledWith('shake')
    fireEvent.click(shaken)
    expect(envelopeIn(container)).not.toBe(shaken)
    expect(envelopeIn(container)).toHaveClass(styles['shaken'] ?? '')
  })
})
