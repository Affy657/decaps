import { act, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'
import { axe } from 'vitest-axe'
import { withTexts } from '@/shared/test/withTexts'
import { InstallApp } from './InstallApp'
import { InstallSuggestion } from './InstallSuggestion'
import { watchInstallationOffer } from './installation'

const IPHONE = 'Mozilla/5.0 (iPhone; CPU iPhone OS 26_1 like Mac OS X) Version/26.1 Safari/604.1'
const IPAD = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) Version/26.1 Safari/605.1.15'
const ANDROID = 'Mozilla/5.0 (Linux; Android 16; Pixel 10) Chrome/150.0.0.0 Mobile Safari/537.36'

const stubPhone = (userAgent: string, maxTouchPoints = 5) => {
  vi.spyOn(navigator, 'userAgent', 'get').mockReturnValue(userAgent)
  Object.defineProperty(navigator, 'maxTouchPoints', { value: maxTouchPoints, configurable: true })
}
const stubDisplay = (isInstalled: boolean) =>
  vi.stubGlobal('matchMedia', () => ({ matches: isInstalled }))
const offerInstallation = () => {
  const prompt = vi.fn(() => Promise.resolve())
  const offer = Object.assign(new Event('beforeinstallprompt', { cancelable: true }), { prompt })
  act(() => {
    window.dispatchEvent(offer)
  })
  expect(offer.defaultPrevented).toBe(true)
  return prompt
}
const openSheet = async () => {
  await userEvent.click(screen.getByRole('button', { name: 'Installer l’appli' }))
  return screen.getByRole('dialog', { name: 'Installer Décaps’' })
}

beforeAll(watchInstallationOffer)

beforeEach(() => stubDisplay(false))

afterEach(() => {
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
})

describe('InstallApp', () => {
  it('asks the phone to install when it offers to, once', async () => {
    stubPhone(ANDROID)
    const prompt = offerInstallation()
    const { container } = render(withTexts(<InstallApp />))
    expect(await openSheet()).toHaveTextContent('Elle s’ouvre en plein écran')
    expect(await axe(container)).toHaveNoViolations()
    await userEvent.click(screen.getByRole('button', { name: 'Installer' }))
    expect(prompt).toHaveBeenCalledOnce()
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    await openSheet()
    expect(screen.queryByRole('button', { name: 'Installer' })).not.toBeInTheDocument()
  })

  it('leaves it for later', async () => {
    stubPhone(ANDROID)
    const prompt = offerInstallation()
    render(withTexts(<InstallApp />))
    await openSheet()
    await userEvent.click(screen.getByRole('button', { name: 'Plus tard' }))
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(prompt).not.toHaveBeenCalled()
    await openSheet()
    await userEvent.click(screen.getByRole('button', { name: 'Installer' }))
    expect(prompt).toHaveBeenCalledOnce()
  })

  it.each([
    ['an iPhone', IPHONE],
    ['an iPad, which says it is a Mac', IPAD],
  ])('explains the steps on %s', async (_, userAgent) => {
    stubPhone(userAgent)
    const { container } = render(withTexts(<InstallApp />))
    expect(await openSheet()).toHaveTextContent('Sur iPhone, ça se passe dans Safari.')
    expect(screen.getAllByRole('listitem').map((step) => step.textContent)).toEqual([
      '1Touche Partager, parfois rangé derrière les trois points',
      '2Choisis « Sur l’écran d’accueil »',
    ])
    expect(await axe(container)).toHaveNoViolations()
    await userEvent.click(screen.getByRole('button', { name: 'Compris' }))
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })

  it.each([
    ['a phone that offers nothing', ANDROID, 5],
    ['a Mac', IPAD, 0],
  ])('points to the menu of the browser on %s', async (_, userAgent, maxTouchPoints) => {
    stubPhone(userAgent, maxTouchPoints)
    render(withTexts(<InstallApp />))
    expect(await openSheet()).toHaveTextContent('Ouvre le menu de ton navigateur')
  })

  it('has nothing to say once installed', () => {
    stubPhone(ANDROID)
    stubDisplay(true)
    const { container } = render(withTexts(<InstallApp />))
    expect(container).toBeEmptyDOMElement()
  })

  it('goes away as soon as the phone has installed the app', () => {
    stubPhone(ANDROID)
    offerInstallation()
    const { container } = render(withTexts(<InstallApp />))
    act(() => {
      window.dispatchEvent(new Event('appinstalled'))
    })
    expect(container).toBeEmptyDOMElement()
  })
})

describe('InstallSuggestion', () => {
  it('says why to install, then asks the phone', async () => {
    stubPhone(ANDROID)
    const prompt = offerInstallation()
    const { container } = render(withTexts(<InstallSuggestion />))
    expect(screen.getByText('Garde Décaps’ sur ton écran d’accueil')).toBeInTheDocument()
    expect(await axe(container)).toHaveNoViolations()
    await openSheet()
    await userEvent.click(screen.getByRole('button', { name: 'Installer' }))
    expect(prompt).toHaveBeenCalledOnce()
  })

  it('has nothing to say once installed', () => {
    stubPhone(IPHONE)
    stubDisplay(true)
    const { container } = render(withTexts(<InstallSuggestion />))
    expect(container).toBeEmptyDOMElement()
  })
})
