import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { it } from 'node:test'

const read = (path) => readFileSync(path, 'utf8')

it('runs the Aspire command line in the version of its packages', () => {
  const { tools } = JSON.parse(read('apps/api/src/Decaps.AppHost/dotnet-tools.json'))
  const packages = read('apps/api/Directory.Packages.props')
  const [, version] = /"Aspire\.Hosting\.AppHost" Version="([^"]+)"/.exec(packages) ?? []
  assert.equal(tools['aspire.cli'].version, version)
})

it('keeps Aspire out of the shared tools, whose restore it breaks', () => {
  const { tools } = JSON.parse(read('apps/api/dotnet-tools.json'))
  assert.equal(tools['aspire.cli'], undefined)
})
