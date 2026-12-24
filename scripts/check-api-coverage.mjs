import { readdirSync, readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { findCoverageGaps, percentOf, readCoverage } from './coverage-rules.mjs'

const FLOORS = { lines: 95, branches: 90 }

const root = fileURLToPath(new URL('..', import.meta.url))
const api = new URL('../apps/api/', import.meta.url)
const report = new URL('coverage/cobertura.xml', api)
const sources = new URL('src/', api)

const projects = readdirSync(sources, { withFileTypes: true })
  .filter((entry) => entry.isDirectory())
  .map(({ name }) => name)
const coverage = readCoverage(readFileSync(report, 'utf8').replaceAll(root, ''))

for (const { project, lines, branches } of coverage) {
  console.log(
    `${project}: ${percentOf(lines).toFixed(1)} % of lines, ${percentOf(branches).toFixed(1)} % of branches`,
  )
}

const gaps = findCoverageGaps(coverage, projects, FLOORS)
if (gaps.length > 0) {
  console.error(`\n${gaps.join('\n')}`)
  process.exit(1)
}
