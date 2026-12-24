import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { findUnverifiedCommits } from './signature-rules.mjs'

const commit = (sha, verified, reason) => ({ sha, commit: { verification: { verified, reason } } })

describe('findUnverifiedCommits', () => {
  it('accepts commits that GitHub verified', () => {
    assert.deepEqual(findUnverifiedCommits([commit('a'.repeat(40), true, 'valid')]), [])
  })

  it('names each unverified commit with its reason', () => {
    const commits = [
      commit('a'.repeat(40), false, 'unsigned'),
      commit('b'.repeat(40), true, 'valid'),
      commit('c'.repeat(40), false, 'unknown_key'),
    ]
    assert.deepEqual(findUnverifiedCommits(commits), ['aaaaaaa: unsigned', 'ccccccc: unknown_key'])
  })
})
