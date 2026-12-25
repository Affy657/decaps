import { execFileSync } from 'node:child_process'
import { mkdirSync, openSync } from 'node:fs'

const [folder, address] = process.argv.slice(2)
const PARTS = ['apps/api', 'contracts', 'global.json', 'package.json']
const LARGEST_ARCHIVE = 100_000_000

function run(command, options, settings) {
  return execFileSync(command, options, { maxBuffer: LARGEST_ARCHIVE, ...settings })
}

const [version] = run('git', ['tag', '--list', 'v*', '--sort=-version:refname'])
  .toString()
  .split('\n')
if (!version) throw new Error('No version to go back to. Fetch the tags of the repository first.')

mkdirSync(folder, { recursive: true })
run('tar', ['-x', '-C', folder], { input: run('git', ['archive', version, ...PARTS]) })
console.log(`Starting ${version} on ${address}`)

const log = openSync(`${folder}/api.log`, 'w')
run(
  'dotnet',
  [
    'run',
    '--project=apps/api/src/Decaps.Api',
    '--configuration=Release',
    '--no-launch-profile',
    '--property:RunAnalyzers=false',
    '--property:OpenApiGenerateDocuments=false',
    '--',
    `--urls=${address}`,
  ],
  {
    cwd: folder,
    env: { ...process.env, ASPNETCORE_ENVIRONMENT: 'Development' },
    stdio: ['ignore', log, log],
  },
)
