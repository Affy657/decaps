import { act, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { axe } from 'vitest-axe'
import { keepLanguageChoice, type Language } from '@/shared/i18n/languages'
import { loadPageTexts } from '@/shared/i18n/pageTexts'
import { stubApi } from '@/shared/test/answers'
import { withApp } from '@/shared/test/withApp'
import { expectWelcomeTour, isWelcomeTourDue } from '@/shared/welcomeTour'
import { WelcomeTour } from './WelcomeTour'

const TITLES = ['Scanne tes bières', 'Remplis tes albums', 'Suis tes amis', 'Monte de niveau']
const FAR = 200
const NEAR = 20

const collection = () =>
  Response.json({ beers: [], experienceGains: { newBeer: 10, newFormat: 5 } })

async function openTour(addresses = ['/before', '/'], language: Language = 'fr') {
  keepLanguageChoice(language)
  const { welcomeTour } = await loadPageTexts()
  const onLeave = vi.fn()
  const router = createMemoryRouter(
    [
      { path: '/before', element: <h1>Before</h1> },
      { path: '/', element: <WelcomeTour texts={welcomeTour} onLeave={onLeave} /> },
    ],
    { initialEntries: addresses },
  )
  const { container } = render(withApp(<RouterProvider router={router} />, language))
  return { container, router, onLeave }
}

const title = () => screen.getByRole('heading', { level: 1 })
const press = (name: string) => fireEvent.click(screen.getByRole('button', { name }))
const turnTo = (wanted: string) => {
  for (const name of TITLES.slice(0, TITLES.indexOf(wanted))) {
    expect(title()).toHaveTextContent(name)
    press('Suivant')
  }
}

function swipe(byX: number, byY = 0, pointerType = 'touch') {
  const main = screen.getByRole('main')
  const start = 300
  const finger = { pointerType, isPrimary: true }
  fireEvent.pointerDown(main, { ...finger, clientX: start, clientY: start })
  fireEvent.pointerUp(main, { ...finger, clientX: start + byX, clientY: start + byY })
}

beforeEach(() => {
  expectWelcomeTour()
  stubApi({ 'GET /me/collection': collection })
})
afterEach(() => localStorage.clear())

describe('the welcome tour', () => {
  it('shows one page after the other, then lets the member in', async () => {
    const { onLeave } = await openTour()
    for (const [index, name] of TITLES.entries()) {
      expect(title()).toHaveTextContent(name)
      expect(title()).toHaveFocus()
      expect(screen.getByRole('img', { name: `Page ${index + 1} sur 4` })).toBeInTheDocument()
      expect(onLeave).not.toHaveBeenCalled()
      press(index === TITLES.length - 1 ? 'C’est parti' : 'Suivant')
    }
    expect(onLeave).toHaveBeenCalledOnce()
    expect(isWelcomeTourDue()).toBe(false)
  })

  it('is over as soon as the member skips it', async () => {
    const { onLeave } = await openTour()
    press('Passer')
    expect(onLeave).toHaveBeenCalledOnce()
    expect(isWelcomeTourDue()).toBe(false)
  })

  it('follows the finger from one page to the next, and stops at both ends', async () => {
    const { onLeave } = await openTour()
    swipe(FAR)
    expect(title()).toHaveTextContent('Scanne tes bières')
    for (const name of TITLES.slice(1)) {
      swipe(-FAR)
      expect(title()).toHaveTextContent(name)
    }
    swipe(-FAR)
    expect(title()).toHaveTextContent('Monte de niveau')
    expect(onLeave).not.toHaveBeenCalled()
    swipe(FAR)
    expect(title()).toHaveTextContent('Suis tes amis')
  })

  it.each([
    ['a short move', [-NEAR, 0]],
    ['a scroll that drifts', [-FAR, FAR * 2]],
    ['a mouse', [-FAR, 0, 'mouse']],
  ] as const)('does not turn the page for %s', async (_, [byX, byY, pointerType]) => {
    await openTour()
    swipe(byX, byY, pointerType)
    expect(title()).toHaveTextContent('Scanne tes bières')
  })

  it('forgets a finger that the phone took for a scroll', async () => {
    await openTour()
    const main = screen.getByRole('main')
    const finger = { pointerType: 'touch', isPrimary: true }
    fireEvent.pointerDown(main, { ...finger, clientX: FAR, clientY: 0 })
    fireEvent.pointerCancel(main, finger)
    fireEvent.pointerUp(main, { ...finger, clientX: 0, clientY: 0 })
    expect(title()).toHaveTextContent('Scanne tes bières')
  })

  it('reads the collection from its first page, so that the app opens on it at once', async () => {
    const answer = vi.fn(collection)
    stubApi({ 'GET /me/collection': answer })
    await openTour()
    expect(title()).toHaveTextContent('Scanne tes bières')
    await waitFor(() => expect(answer).toHaveBeenCalledOnce())
  })

  it('goes one page back with the back button of the phone, even on the first address', async () => {
    const { router } = await openTour(['/'])
    turnTo('Suis tes amis')
    await act(() => router.navigate(-1))
    expect(title()).toHaveTextContent('Remplis tes albums')
    await act(() => router.navigate(-1))
    expect(title()).toHaveTextContent('Scanne tes bières')
    expect(title()).toHaveFocus()
  })

  it('leaves nothing of its pages behind the back button', async () => {
    const { router, onLeave } = await openTour()
    turnTo('Suis tes amis')
    press('Passer')
    await waitFor(() => expect(onLeave).toHaveBeenCalledOnce())
    await act(() => router.navigate(-1))
    expect(await screen.findByRole('heading', { name: 'Before' })).toBeVisible()
  })

  it('tells what the API gives for a new beer and a new format', async () => {
    await openTour()
    turnTo('Monte de niveau')
    expect(await screen.findByText('+10 XP')).toBeInTheDocument()
    expect(screen.getByText('+5 XP')).toBeInTheDocument()
  })

  it('keeps its last page without the network', async () => {
    stubApi({})
    await openTour()
    turnTo('Monte de niveau')
    expect(screen.getByText('Niveau 3')).toBeInTheDocument()
    expect(screen.queryByText(/^\+/)).not.toBeInTheDocument()
  })

  it.each(TITLES)('has no accessibility violation on "%s"', async (name) => {
    const { container } = await openTour()
    turnTo(name)
    expect(title()).toHaveTextContent(name)
    expect(await axe(container)).toHaveNoViolations()
  })

  it('speaks English too', async () => {
    await openTour(['/'], 'en')
    expect(title()).toHaveTextContent('Scan your beers')
    expect(screen.getByRole('button', { name: 'Skip' })).toBeVisible()
  })
})
