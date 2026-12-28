import assert from 'node:assert/strict'
import { beforeEach, describe, it } from 'node:test'
import { findGreenRun } from './green-run.mjs'

const API = 'https://api.github.com/repos/o/r'
const PAGE = 'https://github.com/o/r/actions/runs/7'

describe('findGreenRun', () => {
  let answers

  const find = () =>
    findGreenRun({
      repository: 'o/r',
      commit: 'merged',
      token: 'token',
      fetch: (address, options) => {
        const request = new Request(address, options)
        assert.equal(request.headers.get('Authorization'), 'Bearer token')
        const answer = answers[request.url.replace(API, '')]
        return Promise.resolve(
          answer ? Response.json(answer) : new Response('Unknown', { status: 404 }),
        )
      },
    })

  beforeEach(() => {
    answers = {
      '/git/commits/merged': { tree: { sha: 'content' }, parents: [{ sha: 'before' }] },
      '/commits/merged/pulls': [
        { number: 1, merge_commit_sha: 'other', head: { sha: 'x', repo: { full_name: 'o/r' } } },
        {
          number: 2,
          merge_commit_sha: 'merged',
          head: { sha: 'last', repo: { full_name: 'o/r' } },
        },
      ],
      '/git/commits/last': { tree: { sha: 'content' } },
      '/compare/last...before': { ahead_by: 0 },
      '/actions/workflows/ci.yml/runs?head_sha=last&event=pull_request&status=success': {
        workflow_runs: [{ html_url: PAGE }],
      },
    }
  })

  it('finds the run of the pull request that tested the same content', async () => {
    assert.equal(await find(), PAGE)
  })

  it('finds nothing for a commit that comes from no pull request', async () => {
    answers['/commits/merged/pulls'] = []
    assert.equal(await find(), undefined)
  })

  it('does not trust a run of another repository', async () => {
    answers['/commits/merged/pulls'][1].head.repo = { full_name: 'someone/r' }
    assert.equal(await find(), undefined)
    answers['/commits/merged/pulls'][1].head.repo = null
    assert.equal(await find(), undefined)
  })

  it('finds nothing when master brought something else to the content', async () => {
    answers['/git/commits/last'].tree.sha = 'other content'
    assert.equal(await find(), undefined)
  })

  it('finds nothing when the pull request had not taken the last master', async () => {
    answers['/compare/last...before'].ahead_by = 1
    assert.equal(await find(), undefined)
  })

  it('finds nothing when no run of the pull request is green', async () => {
    answers[
      '/actions/workflows/ci.yml/runs?head_sha=last&event=pull_request&status=success'
    ].workflow_runs = []
    assert.equal(await find(), undefined)
  })

  it('says what GitHub refused', async () => {
    delete answers['/git/commits/last']
    await assert.rejects(find(), /answered 404/)
  })
})
