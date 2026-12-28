import { screen, waitFor } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { axe } from 'vitest-axe'
import { leaveFor } from '@/shared/leaveFor'
import { PATHS } from '@/shared/paths'
import { refusal, stubApi } from '@/shared/test/answers'
import { clickButton } from './clickButton'
import { openAdmin } from './openAdmin'

vi.mock('@/shared/leaveFor', () => ({ leaveFor: vi.fn() }))

const APPROVE = 'POST /admin/assistant/authorizations'
const REQUEST = {
  response_type: 'code',
  client_id: 'https://claude.ai/oauth/client',
  redirect_uri: 'https://claude.ai/api/mcp/auth_callback',
  code_challenge: 'challenge',
  code_challenge_method: 'S256',
  resource: 'https://decaps.example/api/mcp',
  state: 'state+/=',
}

const openRequest = (request: Record<string, string>) =>
  openAdmin(`${PATHS.connectAssistant}?${new URLSearchParams(request).toString()}`)

describe('ConnectAssistantPage', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
    vi.mocked(leaveFor).mockReset()
  })

  it('says what Claude can do, and sends nothing before the answer', async () => {
    const requests = stubApi({})
    const { container } = openRequest(REQUEST)
    expect(await screen.findByText('Claude ne pourra pas')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Refuser' })).toHaveAttribute('href', PATHS.assistant)
    expect(requests).toEqual([])
    expect(await axe(container)).toHaveNoViolations()
  })

  it('sends the whole request, then goes back to Claude', async () => {
    const address = 'https://claude.ai/api/mcp/auth_callback?code=secret'
    const requests = stubApi({ [APPROVE]: () => Response.json({ address }) })
    openRequest(REQUEST)
    await clickButton('Donner l’accès pour 30 jours')
    await waitFor(() => expect(vi.mocked(leaveFor).mock.calls[0]?.[0]).toBe(address))
    expect(requests).toEqual([
      {
        route: APPROVE,
        body: {
          responseType: 'code',
          clientId: REQUEST.client_id,
          redirectUri: REQUEST.redirect_uri,
          codeChallenge: REQUEST.code_challenge,
          codeChallengeMethod: 'S256',
          resource: REQUEST.resource,
          state: REQUEST.state,
        },
      },
    ])
  })

  it('stays on the page when the request does not come from Claude', async () => {
    stubApi({ [APPROVE]: refusal(400, 'notFromClaude') })
    openRequest({})
    await clickButton('Donner l’accès pour 30 jours')
    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Cette demande ne vient pas de Claude. Relance la connexion depuis Claude.',
    )
    expect(leaveFor).not.toHaveBeenCalled()
  })
})
