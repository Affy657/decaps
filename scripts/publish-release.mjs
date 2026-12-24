import { execFileSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { isReleaseOf, releaseNotes } from './release-rules.mjs'

const WORKFLOW = 'ci.yml'

function run(command, args, input) {
  return execFileSync(command, args, { encoding: 'utf8', input }).trim()
}

const { version } = JSON.parse(readFileSync('package.json', 'utf8'))
const notes = releaseNotes(readFileSync('CHANGELOG.md', 'utf8'), version)

run('git', ['fetch', 'origin', 'master'])
const commit = run('git', ['rev-parse', 'origin/master'])
const subject = run('git', ['log', '-1', '--format=%s', commit])

if (!isReleaseOf(subject, version)) {
  throw new Error(`The tip of master is "${subject}", not the release of ${version}.`)
}

const runs = JSON.parse(
  run('gh', ['run', 'list', '--workflow', WORKFLOW, '--commit', commit, '--json', 'conclusion']),
)
if (!runs.some(({ conclusion }) => conclusion === 'success')) {
  throw new Error(`The CI is not green on ${commit}.`)
}

const target = ['--target', commit, '--title', `v${version}`, '--notes-file', '-']
console.log(run('gh', ['release', 'create', `v${version}`, ...target], notes))
