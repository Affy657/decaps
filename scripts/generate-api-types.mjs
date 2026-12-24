import { execSync } from 'node:child_process'
import { readFileSync, writeFileSync } from 'node:fs'

const CONTRACT = 'contracts/decaps-api.json'
const SCHEMA = 'apps/web/src/shared/api/generated/schema.d.ts'
const FILE_TYPED_AS_TEXT = /(\/\*\* Format: binary \*\/\s+\w+\??: )string/g

const generated = execSync(`pnpm exec openapi-typescript ${CONTRACT}`, {
  encoding: 'utf8',
  stdio: ['ignore', 'pipe', 'ignore'],
}).replaceAll(FILE_TYPED_AS_TEXT, '$1Blob')

if (!process.argv.includes('--check')) {
  writeFileSync(SCHEMA, generated)
} else if (readFileSync(SCHEMA, 'utf8') !== generated) {
  console.error('The generated API types are stale: run pnpm run openapi:types')
  process.exit(1)
}
