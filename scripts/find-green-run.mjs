import { appendFileSync } from 'node:fs'
import { findGreenRun } from './green-run.mjs'

const { GITHUB_REPOSITORY, GITHUB_SHA, GITHUB_OUTPUT = '/dev/stdout', GH_TOKEN } = process.env

const run = await findGreenRun({
  repository: GITHUB_REPOSITORY,
  commit: GITHUB_SHA,
  token: GH_TOKEN,
})
console.log(run ? `Already tested, with the same content: ${run}` : 'Never tested as it is.')
appendFileSync(GITHUB_OUTPUT, `tested=${run !== undefined}\n`)
