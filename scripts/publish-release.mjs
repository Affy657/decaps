import { execFileSync } from 'node:child_process'
import { appendFileSync, readFileSync } from 'node:fs'
import {
  checkNothingWaits,
  findReleaseCommit,
  isReleaseOf,
  releaseNotes,
} from './release-rules.mjs'

const WORKFLOW = 'ci.yml'
const CHANGES = 'changes/'
const GUIDE = 'changes/README.md'

const [step = 'publish'] = process.argv.slice(2)
const { GITHUB_OUTPUT = '/dev/stdout', GITHUB_STEP_SUMMARY = '/dev/stdout' } = process.env

function run(command, args, input) {
  return execFileSync(command, args, { encoding: 'utf8', input }).trim()
}

const { version } = JSON.parse(readFileSync('package.json', 'utf8'))
const tag = `v${version}`
const notes = releaseNotes(readFileSync('CHANGELOG.md', 'utf8'), version)

run('git', ['fetch', '--tags', 'origin', 'master'])
const subjectOf = (commit) => run('git', ['log', '-1', '--format=%s', commit])

function findPublished() {
  if (run('git', ['tag', '--list', tag]) === '') return false
  if (!isReleaseOf(subjectOf(tag), version)) throw new Error(`${tag} is not on its release.`)
  return true
}

function findWaiting(commit) {
  const files = run('git', ['ls-tree', '--name-only', commit, CHANGES]).split('\n')
  return files.filter((path) => path !== '' && path !== GUIDE)
}

function findReady() {
  const history = run('git', ['log', '--no-merges', '--format=%H %s', 'origin/master'])
  const commit = findReleaseCommit(history, version)
  checkNothingWaits(findWaiting(commit))
  const search = ['--workflow', WORKFLOW, '--commit', commit, '--json', 'conclusion']
  const runs = JSON.parse(run('gh', ['run', 'list', ...search]))
  if (!runs.some(({ conclusion }) => conclusion === 'success')) {
    throw new Error(`The CI is not green on ${commit}.`)
  }
  return commit
}

const steps = {
  check() {
    findReady()
    appendFileSync(GITHUB_OUTPUT, `version=${version}\n`)
    appendFileSync(GITHUB_STEP_SUMMARY, `## Version ${version}\n\n${notes}\n`)
  },
  publish() {
    if (findPublished()) {
      console.log(`${tag} is already published.`)
      return
    }
    const target = ['--target', findReady(), '--title', tag, '--notes-file', '-']
    console.log(run('gh', ['release', 'create', tag, ...target], notes))
  },
}

if (!Object.hasOwn(steps, step)) {
  throw new Error('Usage: node scripts/publish-release.mjs [check|publish]')
}
steps[step]()
