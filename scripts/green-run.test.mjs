import assert from 'node:assert/strict'
import { beforeEach, describe, it } from 'node:test'
import { changesOnlyDocuments, findGreenRun } from './green-run.mjs'

const API = 'https://api.github.com/repos/o/r'
const PAGE = 'https://github.com/o/r/actions/runs/7'

const answerFrom = (answers) => (address, options) => {
  const request = new Request(address, options)
  assert.equal(request.headers.get('Authorization'), 'Bearer token')
  const answer = answers[request.url.replace(API, '')]
  return Promise.resolve(answer ? Response.json(answer) : new Response('Unknown', { status: 404 }))
}

describe('findGreenRun', () => {
  let answers

  const find = () =>
    findGreenRun({
      repository: 'o/r',
      commit: 'merged',
      token: 'token',
      fetch: answerFrom(answers),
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

describe('changesOnlyDocuments', () => {
  const RUNS = '/actions/workflows/ci.yml/runs?branch=next&event=push&status=success&per_page=1'
  const COMPARISON = '/compare/green...pushed'
  let answers

  const check = () =>
    changesOnlyDocuments({
      repository: 'o/r',
      branch: 'next',
      commit: 'pushed',
      token: 'token',
      fetch: answerFrom(answers),
    })

  beforeEach(() => {
    answers = {
      [RUNS]: { workflow_runs: [{ head_sha: 'green' }] },
      [COMPARISON]: {
        status: 'ahead',
        files: [{ filename: 'docs/adr/0001-first.md' }, { filename: 'AGENTS.md' }],
      },
    }
  })

  it('is true when only documents changed since the last green run', async () => {
    assert.equal(await check(), true)
  })

  it('is false as soon as something else changed', async () => {
    answers[COMPARISON].files.push({ filename: 'apps/web/src/main.tsx' })
    assert.equal(await check(), false)
  })

  it('is false for a document that the tests of the API read', async () => {
    answers[COMPARISON].files.push({ filename: 'docs/access-matrix.md' })
    assert.equal(await check(), false)
  })

  it('is false when a file became a document', async () => {
    answers[COMPARISON].files.push({ filename: 'docs/a.md', previous_filename: 'scripts/a.mjs' })
    assert.equal(await check(), false)
  })

  it('is false when the list of files may be cut', async () => {
    answers[COMPARISON].files = Array.from({ length: 300 }, (_, index) => ({
      filename: `docs/${index}.md`,
    }))
    assert.equal(await check(), false)
  })

  it('is false when the last green run is not behind the commit', async () => {
    answers[COMPARISON].status = 'diverged'
    assert.equal(await check(), false)
  })

  it('is false when the branch was never green', async () => {
    answers[RUNS].workflow_runs = []
    assert.equal(await check(), false)
  })
})
