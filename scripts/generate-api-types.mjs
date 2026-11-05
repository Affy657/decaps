import { execSync } from 'node:child_process'
import { mkdtempSync, readFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

const CONTRACT = 'contracts/decaps-api.json'
const SCHEMA = 'apps/web/src/shared/api/generated/schema.d.ts'
const checkOnly = process.argv.includes('--check')

const generate = (output) =>
  execSync(`pnpm exec openapi-typescript ${CONTRACT} -o "${output}"`, {
    stdio: 'pipe',
  })

if (!checkOnly) {
  generate(SCHEMA)
  process.exit(0)
}

const candidate = join(mkdtempSync(join(tmpdir(), 'decaps-')), 'schema.d.ts')
generate(candidate)
if (readFileSync(candidate, 'utf8') !== readFileSync(SCHEMA, 'utf8')) {
  console.error('The generated API types are stale: run pnpm run openapi:types')
  process.exit(1)
}
