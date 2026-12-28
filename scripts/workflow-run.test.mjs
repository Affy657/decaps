import assert from 'node:assert/strict'
import { beforeEach, describe, it } from 'node:test'
import { createWorkflows } from './workflow-run.mjs'

const REPOSITORY = 'https://api.github.com/repos/o/r'
const PAGE = 'https://github.com/o/r/runs/12'

describe('createWorkflows', () => {
  let states
  let requests
  let pauses

  const workflows = createWorkflows({
    repository: 'o/r',
    token: 'token',
    fetch: async (address, options) => {
      const request = new Request(address, options)
      assert.equal(request.headers.get('Authorization'), 'Bearer token')
      requests.push(`${request.method} ${request.url}`)
      if (request.method === 'GET') {
        const state = states.shift()
        return state ? Response.json(state) : new Response('Down', { status: 502 })
      }
      assert.deepEqual(await request.json(), {
        ref: 'master',
        inputs: { version: '0.7.0' },
        return_run_details: true,
      })
      return Response.json({ workflow_run_id: 12, html_url: PAGE })
    },
    pause: () => {
      pauses += 1
      return Promise.resolve()
    },
    log: () => undefined,
  })

  beforeEach(() => {
    requests = []
    pauses = 0
    states = [{ status: 'queued' }, { status: 'in_progress' }]
  })

  it('starts a workflow on master without waiting for its end', async () => {
    assert.equal(await workflows.start('deploy.yml', { version: '0.7.0' }), 12)
    assert.deepEqual(requests, [`POST ${REPOSITORY}/actions/workflows/deploy.yml/dispatches`])
  })

  it('waits for the end of a run', async () => {
    states.push({ status: 'completed', conclusion: 'success' })
    await workflows.waitFor(12)
    assert.deepEqual(
      requests,
      Array.from({ length: 3 }, () => `GET ${REPOSITORY}/actions/runs/12`),
    )
    assert.equal(pauses, 2)
  })

  it('keeps waiting when GitHub misses an answer', async () => {
    states.push(undefined, { status: 'completed', conclusion: 'success' })
    await workflows.waitFor(12)
    assert.equal(pauses, 3)
  })

  it('gives up when GitHub no longer answers', async () => {
    await assert.rejects(workflows.waitFor(12), /answered 502: Down/)
    assert.equal(pauses, 16)
  })

  it('fails with the run', async () => {
    states.push({ status: 'completed', conclusion: 'failure', name: 'Backup', html_url: PAGE })
    await assert.rejects(
      workflows.waitFor(12),
      /Backup ended with failure: https:\/\/github.com\/o\/r\/runs\/12/,
    )
  })

  it('says why GitHub refused', async () => {
    const refused = createWorkflows({
      repository: 'o/r',
      token: 'token',
      fetch: () => Promise.resolve(new Response('No right', { status: 403 })),
    })
    await assert.rejects(refused.start('deploy.yml'), /answered 403: No right/)
  })
})
