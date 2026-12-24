import { act, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { axe } from 'vitest-axe'
import { withTexts } from '@/shared/test/withTexts'
import { Viewfinder } from './Viewfinder'

const onType = vi.fn()
const onToggleLight = vi.fn()

type ViewfinderProps = Parameters<typeof Viewfinder>[0]

function viewfinder(props: Partial<ViewfinderProps> = {}) {
  return withTexts(
    <Viewfinder aiming light="off" onToggleLight={onToggleLight} onType={onType} {...props} />,
  )
}

const press = (name: string) => fireEvent.click(screen.getByRole('button', { name }))
const waitSeconds = (seconds: number) =>
  act(() => {
    vi.advanceTimersByTime(seconds * 1000)
  })
const lightButtons = () => screen.queryAllByRole('button', { name: /la lampe/ })

describe('Viewfinder', () => {
  beforeEach(() => {
    vi.useFakeTimers()
  })

  afterEach(() => {
    vi.useRealTimers()
    vi.clearAllMocks()
  })

  it('says where to aim', () => {
    render(viewfinder())
    expect(screen.getByRole('heading', { name: 'Vise le code-barres' })).toBeInTheDocument()
    expect(screen.getByText('Il se lit tout seul')).toBeInTheDocument()
  })

  it('helps when nothing was read after a few seconds', () => {
    render(viewfinder())
    waitSeconds(7)
    expect(screen.queryByRole('heading', { name: 'Rapproche-toi' })).not.toBeInTheDocument()
    waitSeconds(1)
    expect(screen.getByRole('heading', { name: 'Rapproche-toi' })).toBeInTheDocument()
    expect(screen.getByText('Le code doit remplir le cadre')).toBeInTheDocument()
    expect(lightButtons()).toHaveLength(2)
  })

  it('starts over with the next scan', () => {
    const { rerender } = render(viewfinder())
    waitSeconds(8)
    rerender(viewfinder({ aiming: false }))
    rerender(viewfinder())
    expect(screen.getByRole('heading', { name: 'Vise le code-barres' })).toBeInTheDocument()
  })

  it('does not count the time spent on the answer', () => {
    render(viewfinder({ aiming: false }))
    waitSeconds(8)
    expect(screen.getByRole('heading', { name: 'Vise le code-barres' })).toBeInTheDocument()
  })

  it('offers to turn the light off once it is on', () => {
    render(viewfinder({ light: 'on' }))
    press('Éteindre la lampe')
    expect(onToggleLight).toHaveBeenCalledOnce()
  })

  it('never mentions a light that the phone lacks', () => {
    render(viewfinder({ light: 'absent' }))
    waitSeconds(8)
    expect(lightButtons()).toHaveLength(0)
    press('Taper le code')
    expect(onType).toHaveBeenCalledOnce()
  })

  it('is accessible while it helps', async () => {
    const { container } = render(viewfinder())
    waitSeconds(8)
    vi.useRealTimers()
    expect(await axe(container)).toHaveNoViolations()
  })
})
