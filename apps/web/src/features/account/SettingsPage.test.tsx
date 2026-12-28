import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { axe } from 'vitest-axe'
import { endAnimation } from '@/shared/test/animation'
import { SAMPLE_PROFILE, stubApi } from '@/shared/test/answers'
import { removeVibrator, stubVibrator } from '@/shared/test/vibrator'
import { withApp } from '@/shared/test/withApp'
import { withRouter } from '@/shared/test/withRouter'
import { SettingsPage } from './SettingsPage'

const looseCap = () => screen.getByRole('button', { name: 'Capsule mal serrée' })

async function openSettings() {
  const { router, screen: page } = withRouter(<SettingsPage />, '/app/settings')
  const { container } = render(withApp(page))
  await screen.findByText(/Adrien/)
  return { container, path: () => router.state.location.pathname }
}

describe('the loose cap of the settings', () => {
  beforeEach(() => {
    stubApi({ 'GET /me': () => Response.json(SAMPLE_PROFILE) })
  })

  afterEach(() => {
    vi.unstubAllGlobals()
    removeVibrator()
  })

  it('leans a little more at each touch, and opens the game at the third', async () => {
    const vibrator = stubVibrator()
    const { path } = await openSettings()
    await userEvent.click(looseCap())
    endAnimation(looseCap())
    await userEvent.click(looseCap())
    endAnimation(looseCap())
    expect(looseCap()).toHaveStyle({ '--touches': '2' })
    expect(path()).toBe('/app/settings')
    await userEvent.click(looseCap())
    endAnimation(looseCap())
    expect(path()).toBe('/app/game')
    expect(vibrator.mock.calls).toEqual([[18], [18], [55]])
  })

  it('has a name for those who cannot see it', async () => {
    const { container } = await openSettings()
    expect(await axe(container)).toHaveNoViolations()
  })
})
