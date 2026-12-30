import { QueryClient } from '@tanstack/react-query'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { WORLD_KEY } from '@/shared/api/friendKeys'
import { refusal, SAMPLE_PROFILE, stubApi } from '@/shared/test/answers'
import { withClient } from '@/shared/test/withApp'
import { WorldLeaderboardSetting } from './WorldLeaderboardSetting'

function open(): QueryClient {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } })
  render(<WorldLeaderboardSetting />, { wrapper: withClient(client) })
  return client
}

const findSwitch = () => screen.findByRole('switch', { name: 'Classement mondial' })

describe('WorldLeaderboardSetting', () => {
  afterEach(() => vi.unstubAllGlobals())

  it('takes me out of the world leaderboard, then reads it again', async () => {
    const requests = stubApi({
      'GET /me': () => Response.json(SAMPLE_PROFILE),
      'PATCH /me': () => Response.json({ ...SAMPLE_PROFILE, inWorldLeaderboard: false }),
    })
    const client = open()
    client.setQueryData(WORLD_KEY, [])
    const setting = await findSwitch()
    expect(setting).toBeChecked()
    await userEvent.click(setting)
    await waitFor(() => expect(setting).not.toBeChecked())
    expect(requests.at(-1)?.body).toEqual({ inWorldLeaderboard: false })
    await waitFor(() => expect(client.getQueryState(WORLD_KEY)?.isInvalidated).toBe(true))
  })

  it('keeps my place and says so when the change does not go through', async () => {
    stubApi({
      'GET /me': () => Response.json(SAMPLE_PROFILE),
      'PATCH /me': refusal(400, 'unexpected'),
    })
    open()
    const setting = await findSwitch()
    await userEvent.click(setting)
    expect(await screen.findByRole('alert')).toBeInTheDocument()
    expect(setting).toBeChecked()
  })
})
