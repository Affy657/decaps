import { render, screen } from '@testing-library/react'
import type { ComponentProps } from 'react'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { beforeEach, describe, expect, it } from 'vitest'
import { axe } from 'vitest-axe'
import { keepLanguageChoice } from '@/shared/i18n/languages'
import { loadPageTexts } from '@/shared/i18n/pageTexts'
import { withTexts } from '@/shared/test/withTexts'
import { WantedCaps } from './WantedCaps'

const QUEUE = ['amber', 'white', 'black', 'blonde', 'amber'] as const

const colorsOf = (container: HTMLElement) =>
  [...container.querySelectorAll('svg')].map(({ dataset }) => dataset.color)

async function open(caps: ComponentProps<typeof WantedCaps>) {
  const router = createMemoryRouter([
    {
      path: '/',
      loader: loadPageTexts,
      element: [<WantedCaps key="caps" {...caps} />, 'The page'],
    },
  ])
  const { container } = render(withTexts(<RouterProvider router={router} />))
  await screen.findByText('The page')
  return container
}

describe('WantedCaps', () => {
  beforeEach(() => keepLanguageChoice('fr'))

  it('names the cap to catch and shows the next ones', async () => {
    const container = await open({ queue: QUEUE, gone: null, settled: 0 })
    expect(screen.getByRole('img', { name: 'Attrape l’ambrée' })).toBeInTheDocument()
    expect(colorsOf(container)).toEqual([...QUEUE])
    expect(await axe(container)).toHaveNoViolations()
  })

  it('keeps the last cap for a moment, on its way out', async () => {
    const container = await open({ queue: QUEUE, gone: 'blonde', settled: 3 })
    expect(colorsOf(container)).toEqual(['blonde', ...QUEUE])
  })

  it('shows nothing before the round is ready', async () => {
    const container = await open({ queue: [], gone: null, settled: 0 })
    expect(container).toHaveTextContent(/^The page$/)
    expect(colorsOf(container)).toEqual([])
  })
})
