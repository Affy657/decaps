import { appendFileSync } from 'node:fs'
import { changesOnlyDocuments, findGreenRun } from './green-run.mjs'

const {
  GITHUB_REF_NAME,
  GITHUB_REPOSITORY,
  GITHUB_SHA,
  GITHUB_OUTPUT = '/dev/stdout',
  GH_TOKEN,
} = process.env

const pushed = { repository: GITHUB_REPOSITORY, commit: GITHUB_SHA, token: GH_TOKEN }

if (GITHUB_REF_NAME === 'next') {
  const documents = await changesOnlyDocuments({ ...pushed, branch: GITHUB_REF_NAME })
  console.log(
    documents ? 'Only documents changed since the last green run.' : 'Everything is tested.',
  )
  appendFileSync(GITHUB_OUTPUT, `documents=${documents}\n`)
} else {
  const run = await findGreenRun(pushed)
  console.log(run ? `Already tested, with the same content: ${run}` : 'Never tested as it is.')
  appendFileSync(GITHUB_OUTPUT, `tested=${run !== undefined}\n`)
}
