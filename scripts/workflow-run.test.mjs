import assert from 'node:assert/strict'
import { beforeEach, describe, it } from 'node:test'
import { runWorkflow } from './workflow-run.mjs'

const REPOSITORY = 'https://api.github.com/repos/o/r'

describe('runWorkflow', () => {
  let states
  let requests
  let pauses

  const run = () =>
    runWorkflow({
      repository: 'o/r',
      token: 'token',
      workflow: 'deploy.yml',
      inputs: { version: '0.7.0' },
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
        return Response.json({ workflow_run_id: 12, html_url: 'https://github.com/o/r/runs/12' })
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

  it('starts the workflow on master, then waits for its end', async () => {
    states.push({ status: 'completed', conclusion: 'success' })
    await run()
    assert.deepEqual(requests, [
      `POST ${REPOSITORY}/actions/workflows/deploy.yml/dispatches`,
      ...Array.from({ length: 3 }, () => `GET ${REPOSITORY}/actions/runs/12`),
    ])
    assert.equal(pauses, 3)
  })

  it('keeps waiting when GitHub misses an answer', async () => {
    states.push(undefined, { status: 'completed', conclusion: 'success' })
    await run()
    assert.equal(pauses, 4)
  })

  it('gives up when GitHub no longer answers', async () => {
    await assert.rejects(run(), /answered 502: Down/)
    assert.equal(pauses, 7)
  })

  it('fails with the workflow', async () => {
    states.push({ status: 'completed', conclusion: 'failure' })
    await assert.rejects(
      run(),
      /deploy.yml ended with failure: https:\/\/github.com\/o\/r\/runs\/12/,
    )
  })

  it('says why GitHub refused', async () => {
    await assert.rejects(
      runWorkflow({
        repository: 'o/r',
        token: 'token',
        workflow: 'deploy.yml',
        fetch: () => Promise.resolve(new Response('No right', { status: 403 })),
      }),
      /answered 403: No right/,
    )
  })
})
