import { readdirSync, readFileSync } from 'node:fs'
import { join, relative, sep } from 'node:path'
import {
  FEATURE_EDGES,
  findComments,
  findCssViolations,
  findImportViolations,
  findLiteralJsxText,
  findMissingSpecimens,
  findUndocumentedComponents,
  findUnknownTokens,
  findUnusedEdges,
} from './architecture-rules.mjs'

const WEB_ROOT = 'apps/web'
const API_ROOT = 'apps/api'
const DESIGN_GUIDE = 'docs/design-system.md'
const IGNORED_FOLDERS = new Set(['bin', 'obj', 'node_modules', 'dist', 'generated', 'Migrations'])

function* walk(folder) {
  for (const entry of readdirSync(folder, { withFileTypes: true })) {
    if (IGNORED_FOLDERS.has(entry.name)) continue
    const path = join(folder, entry.name)
    if (entry.isDirectory()) yield* walk(path)
    else yield path
  }
}

const toPosix = (path) => path.split(sep).join('/')
const problems = []
const webCode = []
const webCodeAndTests = []
const styledSources = []
const report = (path, message) => problems.push(`${toPosix(path)}: ${message}`)

for (const path of walk(join(WEB_ROOT, 'src'))) {
  const source = readFileSync(path, 'utf8')
  const fromWebRoot = toPosix(relative(WEB_ROOT, path))
  const isCode = /\.tsx?$/.test(path)
  const isTest = /\.test\.tsx?$/.test(path)

  if (isCode || path.endsWith('.css')) {
    if (!isTest) styledSources.push({ path, source })
    for (const line of findComments(source)) report(path, `line ${line}: comment`)
  }
  if (isCode) {
    webCodeAndTests.push({ path: fromWebRoot, source })
    if (!isTest) webCode.push({ path: fromWebRoot.replace(/\.tsx?$/, ''), source })
    for (const message of findImportViolations(fromWebRoot, source)) report(path, message)
  }
  if (path.endsWith('.tsx') && !isTest) {
    for (const line of findLiteralJsxText(source)) report(path, `line ${line}: literal text`)
  }
  if (path.endsWith('.module.css')) {
    for (const message of findCssViolations(source)) report(path, message)
  }
}

for (const { path, message } of findUnknownTokens(styledSources)) report(path, message)
for (const message of findUnusedEdges(webCodeAndTests, FEATURE_EDGES)) {
  report('scripts/architecture-rules.mjs', message)
}
for (const name of findMissingSpecimens(webCode)) {
  report(WEB_ROOT, `${name} is missing from the /design page`)
}
for (const message of findUndocumentedComponents(webCode, readFileSync(DESIGN_GUIDE, 'utf8'))) {
  report(DESIGN_GUIDE, message)
}

for (const path of walk(API_ROOT)) {
  if (!path.endsWith('.cs')) continue
  for (const line of findComments(readFileSync(path, 'utf8'))) {
    report(path, `line ${line}: comment`)
  }
}

if (problems.length > 0) {
  console.error(problems.join('\n'))
  console.error(`\n${problems.length} architecture problem(s)`)
  process.exit(1)
}
