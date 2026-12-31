import { onlineManager } from '@tanstack/react-query'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { apiClient } from '../api/client'
import { findNetwork } from '../api/findNetwork'
import { openBackCamera } from '../camera'
import { forget, keep, readKept } from '../storage'
import { SAMPLE_PROFILE, stubApi } from '../test/answers'
import {
  answering,
  answeringAsked,
  answeringLast,
  BROKEN,
  currentSimulation,
  DONE,
  onceSent,
  refusing,
  SILENT,
  startSimulation,
  stopSimulation,
} from './simulation'

const realServer = () => stubApi({ 'GET /me/followers': () => Response.json([]) })
const readProfile = () => apiClient.GET('/me')

describe('a simulation', () => {
  afterEach(() => {
    stopSimulation()
    vi.unstubAllGlobals()
    localStorage.clear()
  })

  it('answers in place of the server', async () => {
    const requests = realServer()
    startSimulation({ path: '/app', answers: { 'GET /me': answering(SAMPLE_PROFILE) } })
    expect((await readProfile()).data).toEqual(SAMPLE_PROFILE)
    expect(requests).toEqual([])
  })

  it('answers an address that holds a name', async () => {
    startSimulation({
      path: '/app',
      answers: { 'GET /codes/{gtin}': answering({ outcome: 'pack' }) },
    })
    const answer = await apiClient.GET('/codes/{gtin}', { params: { path: { gtin: '0200' } } })
    expect(answer.data).toEqual({ outcome: 'pack' })
  })

  it('answers what the address asks for', async () => {
    startSimulation({
      path: '/app',
      answers: {
        'GET /members': answeringAsked((asked) => [
          {
            username: asked.get('username') ?? '',
            badgeColor: 'blonde',
            tier: null,
            photo: null,
            beerCount: 0,
            followed: false,
          },
        ]),
      },
    })
    const { data } = await apiClient.GET('/members', { params: { query: { username: 'Inès' } } })
    expect(data?.map(({ username }) => username)).toEqual(['Inès'])
  })

  it('refuses with the code of the server', async () => {
    startSimulation({ path: '/app', answers: { 'GET /me': refusing(403, 'accountSuspended') } })
    const { response, error } = await readProfile()
    expect(response.status).toBe(403)
    expect(error).toEqual({ code: 'accountSuspended' })
  })

  it('gives its answers one after the other, then keeps the last one', async () => {
    startSimulation({
      path: '/app',
      answers: { 'GET /me': [refusing(401, 'unexpected'), answering(SAMPLE_PROFILE)] },
    })
    const statuses = [await readProfile(), await readProfile(), await readProfile()]
    expect(statuses.map(({ response }) => response.status)).toEqual([401, 200, 200])
  })

  it('accepts at the second try a change that it refused first', async () => {
    startSimulation({
      path: '/app',
      answers: { 'DELETE /me': [refusing(403, 'secondCheckNeeded'), DONE] },
    })
    const answers = [await apiClient.DELETE('/me'), await apiClient.DELETE('/me')]
    expect(answers.map(({ response }) => response.status)).toEqual([403, 204])
  })

  it('changes its answer once a write was sent, however often it was read before', async () => {
    startSimulation({
      path: '/app',
      answers: {
        'GET /me': onceSent(
          'PUT /me/collection/{beer}/like',
          answering(SAMPLE_PROFILE),
          refusing(401, 'unexpected'),
        ),
      },
    })
    const before = [await readProfile(), await readProfile()]
    expect(before.map(({ response }) => response.status)).toEqual([200, 200])
    await apiClient.PUT('/me/collection/{beer}/like', { params: { path: { beer: 'pipeau' } } })
    expect((await readProfile()).response.status).toBe(401)
  })

  it('breaks a request, like a server that is down', async () => {
    startSimulation({ path: '/app', answers: { 'GET /me': BROKEN } })
    await expect(readProfile()).rejects.toThrow(TypeError)
  })

  it('loses the network after an answer, like a phone that enters a cellar', async () => {
    startSimulation({ path: '/app', answers: { 'GET /me': answeringLast(SAMPLE_PROFILE) } })
    expect(onlineManager.isOnline()).toBe(true)
    expect((await readProfile()).data).toEqual(SAMPLE_PROFILE)
    expect(onlineManager.isOnline()).toBe(false)
  })

  it('leaves a request without an answer until it is given up', async () => {
    startSimulation({ path: '/app', answers: { 'GET /me': SILENT } })
    const visit = new AbortController()
    const request = apiClient.GET('/me', { signal: visit.signal })
    visit.abort()
    await expect(request).rejects.toThrow('aborted')
  })

  it('never lets a write reach the server', async () => {
    const requests = realServer()
    startSimulation({ path: '/app' })
    const { response } = await apiClient.DELETE('/me')
    expect(response.status).toBe(204)
    expect(requests).toEqual([])
  })

  it('reads on the server what it does not answer', async () => {
    const requests = realServer()
    startSimulation({ path: '/app' })
    await apiClient.GET('/me/followers')
    expect(requests.map(({ route }) => route)).toEqual(['GET /me/followers'])
  })

  it('keeps the phone offline, whatever the server says', async () => {
    const requests = realServer()
    startSimulation({ path: '/app', isOffline: true })
    expect(onlineManager.isOnline()).toBe(false)
    await findNetwork()
    expect(requests).toEqual([])
    expect(onlineManager.isOnline()).toBe(false)
    stopSimulation()
    expect(onlineManager.isOnline()).toBe(true)
  })

  it('starts with what it keeps, and never touches what the phone keeps', () => {
    keep('inviter', 'Lucas')
    keep('theme', 'dark')
    startSimulation({ path: '/app', kept: { inviter: null, 'sign-up': '1' } })
    expect(['inviter', 'theme', 'sign-up'].map(readKept)).toEqual([null, 'dark', '1'])
    keep('theme', 'light')
    forget('sign-up')
    expect(['theme', 'sign-up'].map(readKept)).toEqual(['light', null])
    stopSimulation()
    expect(['inviter', 'theme', 'sign-up'].map(readKept)).toEqual(['Lucas', 'dark', null])
  })

  it('refuses the camera like the phone does', async () => {
    startSimulation({ path: '/app', cameraProblem: 'NotAllowedError' })
    await expect(openBackCamera({ width: 1, height: 1 })).rejects.toMatchObject({
      name: 'NotAllowedError',
    })
  })

  it('leaves nothing behind once stopped', async () => {
    const requests = realServer()
    startSimulation({ path: '/app', answers: { 'GET /me/followers': BROKEN } })
    stopSimulation()
    expect(currentSimulation()).toBeNull()
    expect((await apiClient.GET('/me/followers')).data).toEqual([])
    expect(requests).toHaveLength(1)
  })
})
