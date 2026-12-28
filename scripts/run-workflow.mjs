import { appendFileSync } from 'node:fs'
import { createWorkflows } from './workflow-run.mjs'

const { GITHUB_REPOSITORY, GITHUB_OUTPUT = '/dev/stdout', GH_TOKEN } = process.env
const [step, target, ...inputs] = process.argv.slice(2)

const workflows = createWorkflows({ repository: GITHUB_REPOSITORY, token: GH_TOKEN })
const start = () => workflows.start(target, Object.fromEntries(inputs.map((one) => one.split('='))))

const steps = {
  start: async () => appendFileSync(GITHUB_OUTPUT, `run=${await start()}\n`),
  run: async () => workflows.waitFor(await start()),
  'wait-for': () => workflows.waitFor(target),
}

if (!Object.hasOwn(steps, step) || !target) {
  throw new Error(
    'Usage: node scripts/run-workflow.mjs start|run <file> [input=value], or wait-for <run>',
  )
}
await steps[step]()
