import { close } from '@sentry/browser'
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from 'vitest'
import { trackErrors } from './errorTracking'

const DSN = 'https://key@errors.example/1'
const INVITATION = 'private-invitation'

const reports: string[] = []

describe('trackErrors', () => {
  beforeAll(() => {
    vi.stubGlobal('fetch', (_address: string, { body }: { body: string }) => {
      reports.push(body)
      return Promise.resolve(new Response())
    })
  })

  afterEach(async () => {
    await close()
    reports.length = 0
    window.history.replaceState(null, '', '/')
  })

  afterAll(() => {
    vi.unstubAllGlobals()
  })

  it('sends an error with the version that failed', async () => {
    const report = trackErrors(DSN, '1.2.3')
    report(new Error('The cap is stuck.'))
    await vi.waitFor(() => expect(reports).toHaveLength(1))
    expect(reports[0]).toContain('The cap is stuck.')
    expect(reports[0]).toContain('"release":"decaps-web@1.2.3"')
  })

  it('sends nothing as long as nothing fails', async () => {
    trackErrors(DSN, '1.2.3')
    await close(100)
    expect(reports).toEqual([])
  })

  it('keeps the parameters of an address to itself', async () => {
    window.history.replaceState(null, '', `/?invitation=${INVITATION}#${INVITATION}`)
    const report = trackErrors(DSN, '1.2.3')
    await fetch(`/api/search?name=${INVITATION}`, { method: 'POST', body: '' })
    window.history.pushState(null, '', `/app/sign-in?invitation=${INVITATION}#${INVITATION}`)
    window.history.pushState(null, '', '/app')
    reports.length = 0
    report(new Error('The cap is stuck.'))
    await vi.waitFor(() => expect(reports).toHaveLength(1))
    expect(reports[0]).toContain('/api/search')
    expect(reports[0]).toContain('/app/sign-in')
    expect(reports[0]).not.toContain(INVITATION)
  })

  it('never says who the member is, nor what they tapped or typed', async () => {
    const report = trackErrors(DSN, '1.2.3')
    const button = document.createElement('button')
    button.ariaLabel = 'Follow camille'
    document.body.append(button)
    button.click()
    await fetch('/api/members/camille', { method: 'POST', body: '' })
    window.history.pushState(null, '', '/app/members/camille')
    window.history.pushState(null, '', '/camille')
    reports.length = 0
    report(new Error('The cap is stuck.'))
    await vi.waitFor(() => expect(reports).toHaveLength(1))
    expect(reports[0]).not.toContain('camille')
    expect(reports[0]).toContain('"infer_ip":"never"')
    expect(reports[0]).not.toContain('"Console"')
    button.remove()
  })
})
