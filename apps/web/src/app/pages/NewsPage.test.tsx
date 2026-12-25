import { render, screen, within } from '@testing-library/react'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { describe, expect, it } from 'vitest'
import { axe } from 'vitest-axe'
import type { Language } from '@/shared/i18n/languages'
import { withTexts } from '@/shared/test/withTexts'
import { NewsPage } from './NewsPage'

function renderNews(language?: Language) {
  const router = createMemoryRouter([{ path: '/', Component: NewsPage }])
  return render(withTexts(<RouterProvider router={router} />, language))
}

const versionNamed = (name: string) => screen.getByRole('region', { name })

describe('NewsPage', () => {
  it('starts with the version of the app', () => {
    renderNews()
    const [latest] = screen.getAllByRole('heading', { level: 2 })
    expect(latest).toHaveTextContent(`Version ${import.meta.env.VITE_APP_VERSION}`)
  })

  it('says when a version came and what it brought, by kind', () => {
    renderNews()
    const version = versionNamed('Version 0.9.1')
    expect(within(version).getByText('25 décembre 2026')).toBeInTheDocument()
    expect(
      within(version)
        .getAllByRole('heading', { level: 3 })
        .map(({ textContent }) => textContent),
    ).toEqual(['Amélioré', 'Corrigé'])
    expect(within(version).getByText(/podium/)).toBeInTheDocument()
  })

  it('speaks the language of the app', () => {
    renderNews('en')
    const version = versionNamed('Version 0.9.1')
    expect(within(version).getByText('December 25, 2026')).toBeInTheDocument()
    expect(within(version).getByText(/podium for the first three/)).toBeInTheDocument()
  })

  it('has no accessibility problem', async () => {
    const { container } = renderNews()
    expect(await axe(container)).toHaveNoViolations()
  })
})
