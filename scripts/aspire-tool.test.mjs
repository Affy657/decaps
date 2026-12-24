import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { it } from 'node:test'

const read = (path) => readFileSync(path, 'utf8')

it('runs the Aspire command line in the version of its packages', () => {
  const { scripts } = JSON.parse(read('package.json'))
  const packages = read('apps/api/Directory.Packages.props')
  const [, tool] = /aspire\.cli@([\d.]+)/.exec(scripts.aspire) ?? []
  const [, version] = /"Aspire\.Hosting\.AppHost" Version="([^"]+)"/.exec(packages) ?? []
  assert.equal(tool, version)
})

it('keeps Aspire out of the shared tools, whose restore it breaks', () => {
  const { tools } = JSON.parse(read('apps/api/dotnet-tools.json'))
  assert.equal(tools['aspire.cli'], undefined)
})
