import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { GROUPS, selectGroups } from './verify-groups.mjs'

const commandsOf = (groups) => groups.flatMap(({ steps }) => steps.map(([, command]) => command))

describe('selectGroups', () => {
  it('returns the requested groups in order', () => {
    assert.deepEqual(selectGroups(['web', 'rules']), [GROUPS.web, GROUPS.rules])
  })

  it('refuses an unknown group', () => {
    assert.throws(() => selectGroups(['nope']), /Unknown group: nope/)
  })

  it('refuses an empty selection', () => {
    assert.throws(() => selectGroups([]), /rules/)
  })

  it('plays every quick step in the full verification too', () => {
    const { quick, ...others } = GROUPS
    const complete = new Set(commandsOf(Object.values(others)))
    assert.deepEqual(
      commandsOf([quick]).filter((command) => !complete.has(command)),
      [],
    )
  })
})
