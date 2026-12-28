import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { describe, expect, it } from 'vitest'
import { axe } from 'vitest-axe'
import type { Language } from '@/shared/i18n/languages'
import { news } from '@/shared/i18n/news'
import { withTexts } from '@/shared/test/withTexts'
import { NewsPage } from './NewsPage'

function renderNews(language?: Language) {
  const router = createMemoryRouter([{ path: '/', Component: NewsPage }])
  return render(withTexts(<RouterProvider router={router} />, language))
}

const versionNamed = (name: string) => screen.getByRole('region', { name })

const seeAll = () => userEvent.click(screen.getByRole('button', { name: /autres|others/ }))

describe('NewsPage', () => {
  it('starts with the latest versions, and shows the others on demand', async () => {
    renderNews()
    expect(screen.getAllByRole('region')).toHaveLength(5)
    await seeAll()
    expect(screen.getAllByRole('region')).toHaveLength(news.versions.length)
  })

  it('says when a version came and what it brought, by kind', async () => {
    renderNews()
    await seeAll()
    const version = versionNamed('Version 0.9.1')
    expect(within(version).getByText('25 décembre 2026')).toBeInTheDocument()
    expect(
      within(version)
        .getAllByRole('heading', { level: 3 })
        .map(({ textContent }) => textContent),
    ).toEqual(['Amélioré', 'Corrigé'])
    expect(within(version).getByText(/podium/)).toBeInTheDocument()
  })

  it('speaks the language of the app', async () => {
    renderNews('en')
    await seeAll()
    const version = versionNamed('Version 0.9.1')
    expect(within(version).getByText('December 25, 2026')).toBeInTheDocument()
    expect(within(version).getByText(/podium for the first three/)).toBeInTheDocument()
  })

  it('has no accessibility problem', async () => {
    const { container } = renderNews()
    expect(await axe(container)).toHaveNoViolations()
  })
})
