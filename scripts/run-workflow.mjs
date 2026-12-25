import { runWorkflow } from './workflow-run.mjs'

const [workflow, version] = process.argv.slice(2)
const { GITHUB_REPOSITORY, GH_TOKEN } = process.env
if (!workflow) throw new Error('Usage: node scripts/run-workflow.mjs <file> [version]')

await runWorkflow({
  repository: GITHUB_REPOSITORY,
  token: GH_TOKEN,
  workflow,
  inputs: version ? { version } : {},
})
