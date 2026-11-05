import { spawnSync } from 'node:child_process'

const STEPS = [
  ['architecture rules tests', 'node --test scripts/architecture-rules.test.mjs'],
  ['architecture', 'pnpm run check:architecture'],
  ['formatting', 'pnpm run format:check'],
  ['lint', 'pnpm run lint'],
  ['types', 'pnpm run typecheck'],
  ['web tests', 'pnpm run test:coverage'],
  ['web build', 'pnpm run build'],
  ['api formatting', 'pnpm run format:api:check'],
  ['api build and contract', 'dotnet build apps/api/Decaps.slnx -c Release'],
  ['api contract types', 'pnpm run openapi:types:check'],
  ['api tests', 'pnpm run test:api'],
  ['browser tests', 'pnpm run test:e2e'],
]

for (const [name, command] of STEPS) {
  const startedAt = Date.now()
  const { status } = spawnSync(command, { shell: true, stdio: 'pipe', encoding: 'utf8' })
  const seconds = ((Date.now() - startedAt) / 1000).toFixed(1)
  if (status !== 0) {
    console.error(`FAILED ${name} (${seconds} s)`)
    const { stdout, stderr } = spawnSync(command, { shell: true, encoding: 'utf8' })
    console.error(stdout, stderr)
    process.exit(1)
  }
  console.log(`ok ${name} (${seconds} s)`)
}
