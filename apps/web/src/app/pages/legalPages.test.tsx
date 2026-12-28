import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { axe } from 'vitest-axe'
import { keepLanguageChoice, type Language } from '@/shared/i18n/languages'
import { SAMPLE_PROFILE, stubApi, visitor } from '@/shared/test/answers'
import { withApp } from '@/shared/test/withApp'
import { routes } from '../routes'

function openAt(path: string, language: Language = 'fr') {
  keepLanguageChoice(language)
  const router = createMemoryRouter(routes, { initialEntries: [path] })
  const { container } = render(withApp(<RouterProvider router={router} />, language))
  return { container, address: () => router.state.location.pathname }
}

describe('the privacy page and the legal notice', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
    localStorage.clear()
  })

  it.each([
    ['/privacy', 'fr', 'Confidentialité'],
    ['/privacy', 'en', 'Privacy'],
    ['/legal', 'fr', 'Mentions légales'],
    ['/legal', 'en', 'Legal notice'],
  ] as const)('opens %s in %s without an account nor the server', async (path, language, title) => {
    stubApi({})
    const { container } = openAt(path, language)

    expect(await screen.findByRole('heading', { level: 1, name: title })).toBeInTheDocument()
    expect(await axe(container)).toHaveNoViolations()
  })

  it.each(['/privacy', '/legal'])('says on %s who to write to', async (path) => {
    openAt(path)

    const [address] = await screen.findAllByRole('link', { name: /@/ })
    expect(address).toHaveAttribute('href', `mailto:${address?.textContent}`)
  })

  it('names every service that receives data', async () => {
    openAt('/privacy')

    const services = await screen.findByRole('region', { name: 'Qui d’autre reçoit des données' })
    const names = within(services)
      .getAllByRole('term')
      .map((name) => name.textContent)
    expect(names).toEqual([
      'Google Cloud et Firebase',
      'Neon',
      'Resend',
      'Sentry',
      'Google, si tu te connectes avec',
      'Apple, Google, Mozilla ou Microsoft, si tu actives les notifications',
      'Anthropic',
    ])
  })

  it.each([
    ['Confidentialité', '/privacy'],
    ['Mentions légales', '/legal'],
  ])('leads a visitor from the home to %s and back', async (name, path) => {
    stubApi({ 'GET /me': visitor })
    const { address } = openAt('/')

    await userEvent.click(await screen.findByRole('link', { name }))
    await waitFor(() => expect(address()).toBe(path))
    await userEvent.click(await screen.findByRole('button', { name: 'Retour' }))
    await waitFor(() => expect(address()).toBe('/'))
  })

  it.each([
    ['Confidentialité', '/privacy'],
    ['Mentions légales', '/legal'],
  ])('leads a member from the settings to %s', async (name, path) => {
    stubApi({ 'GET /me': () => Response.json(SAMPLE_PROFILE) })
    const { address } = openAt('/app/settings')

    await userEvent.click(await screen.findByRole('link', { name }))

    await waitFor(() => expect(address()).toBe(path))
  })
})
