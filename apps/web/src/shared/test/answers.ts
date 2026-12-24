import { vi } from 'vitest'
import type { Profile } from '../api/client'

type Answer = () => Response | Promise<Response>

export const SAMPLE_PROFILE: Profile = {
  username: 'Adrien',
  badgeColor: 'green',
  photo: null,
  description: '',
  language: 'french',
  memberSince: '2026-12-24T12:00:00Z',
  additionsBlocked: false,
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

export function stubApi(answers: Readonly<Record<string, Answer>>) {
  const requests: { readonly route: string; readonly body: unknown }[] = []
  const answer = async (request: Request) => {
    const route = `${request.method} ${new URL(request.url).pathname.replace('/api', '')}`
    const text = await request.text()
    requests.push({ route, body: text === '' ? null : JSON.parse(text) })
    const reply = answers[route]
    if (reply === undefined) throw new TypeError(`No answer for ${route}`)
    return reply()
  }
  vi.stubGlobal('fetch', vi.fn(answer))
  return requests
}
