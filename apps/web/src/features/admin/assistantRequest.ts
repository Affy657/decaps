import type { AssistantRequest } from '@/shared/api/client'

export function readAssistantRequest(address: URLSearchParams): AssistantRequest {
  return {
    responseType: address.get('response_type') ?? '',
    clientId: address.get('client_id') ?? '',
    redirectUri: address.get('redirect_uri') ?? '',
    codeChallenge: address.get('code_challenge') ?? '',
    codeChallengeMethod: address.get('code_challenge_method') ?? '',
    resource: address.get('resource'),
    state: address.get('state'),
  }
}
