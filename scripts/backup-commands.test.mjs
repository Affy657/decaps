import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { it } from 'node:test'

const restoreService = () =>
  /^ {2}restore:\n(?: {4}.*\n|\n)+/m.exec(readFileSync('compose.backup.yaml', 'utf8'))?.[0] ?? ''

const restoreCommand = () =>
  JSON.parse(readFileSync('package.json', 'utf8')).scripts['database:restore']

it('leaves the place of the command to the file given to database:restore', () => {
  assert.match(restoreCommand(), / run --rm restore$/)
  assert.match(restoreService(), /entrypoint: \[.*\/scripts\/restore\.sh\]/)
  assert.doesNotMatch(restoreService(), /command:/)
})
