import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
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

  it('plays every group on a computer and in the CI', () => {
    const names = Object.keys(GROUPS).filter((name) => name !== 'quick')
    const { scripts } = JSON.parse(readFileSync('package.json', 'utf8'))
    const workflow = readFileSync('.github/workflows/ci.yml', 'utf8')
    const played = Array.from(workflow.matchAll(/pnpm run verify (\w+)/g), ([, name]) => name)

    assert.equal(scripts['verify:local'], `node scripts/verify.mjs ${names.join(' ')}`)
    assert.deepEqual(new Set(played), new Set(names))
  })
})
