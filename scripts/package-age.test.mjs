import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { it } from 'node:test'

const MINUTES_IN_A_DAY = 24 * 60

it('installs no package younger than the ones Dependabot accepts', () => {
  const dependabot = readFileSync('.github/dependabot.yml', 'utf8')
  const [, npm] = dependabot.split('- package-ecosystem: npm\n')
  const [, days] = /default-days: (\d+)/.exec(npm) ?? []
  const minutes = /^minimumReleaseAge: (\d+)$/m.exec(readFileSync('pnpm-workspace.yaml', 'utf8'))

  assert.equal(Number(minutes?.[1]), Number(days) * MINUTES_IN_A_DAY)
})
