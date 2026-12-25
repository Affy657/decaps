import { spawn } from 'node:child_process'
import { describeFlakyTest, findFlakyTests } from './flaky-rules.mjs'
import { selectGroups } from './verify-groups.mjs'

const onGitHub = process.env.GITHUB_ACTIONS === 'true'

function run([name, command]) {
  const startedAt = Date.now()
  return new Promise((resolve) => {
    const output = []
    const child = spawn(command, { shell: true })
    child.stdout.on('data', (chunk) => output.push(chunk))
    child.stderr.on('data', (chunk) => output.push(chunk))
    child.on('close', (status) => {
      const text = Buffer.concat(output).toString()
      const seconds = ((Date.now() - startedAt) / 1000).toFixed(1)
      if (status === 0) console.log(`ok ${name} (${seconds} s)`)
      else console.error(`FAILED ${name} (${seconds} s)\n${text}`)
      for (const test of findFlakyTests(text)) console.log(describeFlakyTest(test, { onGitHub }))
      resolve(status === 0)
    })
  })
}

const inOrder = (items, action) =>
  items.reduce(async (previous, item) => (await previous) && action(item), Promise.resolve(true))

const together = async (items, action) => (await Promise.all(items.map(action))).every(Boolean)

const groups = selectGroups(process.argv.slice(2))
const succeeded = await inOrder(groups, ({ parallel, steps }) =>
  (parallel ? together : inOrder)(steps, run),
)
process.exitCode = succeeded ? 0 : 1
