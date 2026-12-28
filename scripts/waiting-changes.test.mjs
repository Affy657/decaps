import assert from 'node:assert/strict'
import { it } from 'node:test'
import { readWaitingChanges } from './waiting-changes.mjs'

it('can release every change that waits for a version', () => {
  assert.doesNotThrow(readWaitingChanges)
})
