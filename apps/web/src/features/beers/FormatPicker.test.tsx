import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { axe } from 'vitest-axe'
import type { BeerFormat } from '@/shared/domain/format'
import { withTexts } from '@/shared/test/withTexts'
import { FormatPicker } from './FormatPicker'

const onChange = vi.fn()

type PickerProps = { readonly initial: BeerFormat | null; readonly isSent: boolean }

function Picker({ initial, isSent }: PickerProps) {
  const [format, setFormat] = useState(initial)
  const change = (changed: BeerFormat | null) => {
    onChange(changed)
    setFormat(changed)
  }
  return <FormatPicker format={format} readOnly={isSent} onChange={change} />
}

const open = (initial: BeerFormat | null = null, isSent = false) =>
  render(withTexts(<Picker initial={initial} isSent={isSent} />))

const answersOf = (group: string) =>
  within(screen.getByRole('group', { name: group })).getAllByRole('radio')
const choose = (name: string) => userEvent.click(screen.getByRole('radio', { name }))
const showOthers = () => userEvent.click(screen.getByRole('button', { name: /autres volumes/ }))
const drawingOf = (name: string) =>
  screen.getByRole('radio', { name }).closest('label')?.querySelector('svg')
const heightOf = (name: string) =>
  Number(drawingOf(name)?.parentElement?.style.getPropertyValue('--drawing-ratio'))
const shapes = () => screen.queryByRole('group', { name: 'Forme' })

describe('FormatPicker', () => {
  afterEach(() => {
    vi.restoreAllMocks()
    onChange.mockReset()
  })

  it('starts on the usual volumes of a bottle, without choosing for the member', () => {
    open()
    expect(screen.getByRole('radio', { name: 'Bouteille' })).toBeChecked()
    expect(answersOf('Volume')).toHaveLength(7)
    expect(screen.getAllByRole('radio', { checked: true })).toHaveLength(1)
    expect(shapes()).not.toBeInTheDocument()
  })

  it('takes a bottle of 33 cl in one touch, in its ordinary shape', async () => {
    const { container } = open()
    await choose('33 cl')
    expect(onChange).toHaveBeenLastCalledWith('bottle33')
    expect(screen.getByRole('radio', { name: 'Classique' })).toBeChecked()
    expect(await axe(container)).toHaveNoViolations()
  })

  it('brings the shapes into view when a volume has several', async () => {
    const scrolled = vi.spyOn(Element.prototype, 'scrollIntoView')
    open()
    await choose('33 cl')
    expect(scrolled.mock.contexts).toEqual([shapes()])
    await choose('Trapue')
    expect(onChange).toHaveBeenLastCalledWith('stubbyBottle33')
  })

  it('draws the chosen shape on its volume', async () => {
    open()
    const ordinary = drawingOf('33 cl')?.innerHTML
    await choose('33 cl')
    await choose('Trapue')
    expect(drawingOf('33 cl')?.innerHTML).toBe(drawingOf('Trapue')?.innerHTML)
    await choose('50 cl')
    expect(drawingOf('33 cl')?.innerHTML).toBe(ordinary)
  })

  it('draws a larger volume taller, up to the height of the tile', async () => {
    open()
    expect(heightOf('25 cl')).toBeLessThan(heightOf('33 cl'))
    expect(heightOf('75 cl')).toBeLessThan(heightOf('1,5 L'))
    await showOthers()
    expect(heightOf('18 L')).toBe(1)
  })

  it('asks for no shape when the volume has a single one', async () => {
    open()
    await choose('66 cl')
    expect(onChange).toHaveBeenLastCalledWith('bottle66')
    expect(shapes()).not.toBeInTheDocument()
  })

  it('forgets the volume when the container changes', async () => {
    open('bottle33')
    await choose('Canette')
    expect(onChange).toHaveBeenLastCalledWith(null)
    await choose('50 cl')
    expect(onChange).toHaveBeenLastCalledWith('can50')
  })

  it('shows the rare volumes on demand, and leads to the first one', async () => {
    open()
    await showOthers()
    expect(answersOf('Volume')).toHaveLength(35)
    expect(screen.getByRole('radio', { name: '18,9 cl' })).toHaveFocus()
    expect(onChange).not.toHaveBeenCalled()
    await choose('3 L')
    expect(onChange).toHaveBeenLastCalledWith('jeroboam300')
    await choose('33 cl')
    expect(answersOf('Volume')).toHaveLength(35)
  })

  it('folds the volumes again in another container', async () => {
    open()
    await showOthers()
    await choose('Canette')
    expect(answersOf('Volume')).toHaveLength(7)
  })

  it('shows the ten volumes of a keg at once', async () => {
    open()
    await choose('Fût')
    expect(answersOf('Volume')).toHaveLength(10)
    expect(screen.queryByRole('button')).not.toBeInTheDocument()
  })

  it.each<[BeerFormat, readonly string[]]>([
    ['slimCan33', ['Canette', '33 cl', 'Fine']],
    ['can13', ['Canette', '13,5 cl']],
    ['plasticBottle150', ['Bouteille', '1,5 L', 'Plastique']],
    ['keg200', ['Fût', '2 L']],
  ])('opens on the current format, %s', (format, chosen) => {
    open(format)
    const names = screen
      .getAllByRole('radio', { checked: true })
      .map((radio) => radio.closest('label')?.textContent)
    expect(names).toEqual(chosen)
  })

  it('keeps the choice while it is sent', async () => {
    open('can33', true)
    await choose('Fût')
    await choose('50 cl')
    expect(onChange).not.toHaveBeenCalled()
    expect(screen.getByRole('radio', { name: '33 cl' })).toBeChecked()
  })
})
