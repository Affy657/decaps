import { vi } from 'vitest'
import type { Profile } from '../api/client'

type Answer = (request: Request) => Response | Promise<Response>

export const SAMPLE_PROFILE: Profile = {
  username: 'Adrien',
  badgeColor: 'green',
  photo: null,
  description: '',
  language: 'french',
  memberSince: '2026-12-24T12:00:00Z',
  inWorldLeaderboard: true,
  additionsBlocked: false,
  additionsBlockedUntil: null,
  deletionAt: null,
  isAdmin: false,
}

export const refusal = (status: number, code: string) => () => Response.json({ code }, { status })

export const visitor = refusal(401, 'unexpected')

export function heldAnswer() {
  const receivers: ((response: Response) => void)[] = []
  const promise = new Promise<Response>((resolve) => {
    receivers.push(resolve)
  })
  const release = (response: Response) => receivers.forEach((receive) => receive(response))
  return { promise, release }
}

async function bodyOf(request: Request): Promise<unknown> {
  const text = await request.text()
  if (text === '') return null
  return request.headers.get('Content-Type') === 'application/json' ? JSON.parse(text) : text
}

export function stubApi(answers: Readonly<Record<string, Answer>>) {
  const requests: { readonly route: string; readonly body: unknown }[] = []
  const answer = async (request: Request) => {
    const route = `${request.method} ${new URL(request.url).pathname.replace('/api', '')}`
    requests.push({ route, body: await bodyOf(request) })
    const reply = answers[route]
    if (reply === undefined) throw new TypeError(`No answer for ${route}`)
    return reply(request)
  }
  vi.stubGlobal('fetch', vi.fn(answer))
  return requests
}
