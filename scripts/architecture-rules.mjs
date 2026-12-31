import { posix } from 'node:path'

const FEATURE_EDGES = {
  account: ['beers'],
  admin: ['account', 'beers', 'breweries', 'extras', 'friends', 'identify'],
  beers: [],
  breweries: ['beers', 'collection', 'friends'],
  collection: ['beers', 'outage'],
  extras: ['beers', 'collection', 'outage'],
  feedback: ['account', 'friends', 'profile'],
  game: ['collection'],
  friends: ['account', 'beers', 'collection', 'extras', 'notifications', 'profile'],
  map: ['beers', 'breweries', 'collection', 'friends'],
  notifications: ['beers'],
  outage: ['beers'],
  profile: ['account', 'beers', 'collection', 'extras', 'notifications', 'outage'],
  identify: ['account', 'beers', 'collection', 'extras'],
  strikes: ['account'],
  scan: ['account', 'beers', 'collection', 'extras', 'identify', 'series'],
  series: ['beers', 'breweries', 'collection', 'friends', 'map', 'notifications', 'profile'],
  simulations: [
    'account',
    'admin',
    'beers',
    'breweries',
    'collection',
    'extras',
    'friends',
    'game',
    'notifications',
    'series',
  ],
  tools: ['account', 'beers', 'collection', 'friends'],
  welcome: ['beers', 'collection', 'scan', 'series'],
}

const ALLOWED_DIRECTIVE = /^\s*(oxlint-|@ts-expect-error|\/ <reference)/
const STRING_OR_COMMENT = new RegExp(
  [
    /"(?:\\[\s\S]|[^"\\])*"/,
    /'(?:\\[\s\S]|[^'\\])*'/,
    /`(?:\\[\s\S]|[^`\\])*`/,
    /\/\/(?<comment>[^\n]*)/,
    /\/\*(?<comment>[\s\S]*?)\*\//,
  ]
    .map(({ source }) => source)
    .join('|'),
  'g',
)
const LITERAL_COLOR = /#[0-9a-f]{3,8}\b|\b(?:rgb|rgba|hsl|hsla)\(/i
const TOKEN_ONLY_PROPERTIES =
  /^(?:padding|margin|gap|row-gap|column-gap|font-size|font-weight|line-height|letter-spacing|font-family|border-radius|z-index|opacity|transition|animation)(?:-[a-z-]+)?$/
const LITERAL_MEASURE = /(?<![\w.-])(?:\d+(?:\.\d+)?|\.\d+)(?:px|rem|em|ms|s)?\b/g
const ALLOWED_MEASURE = /^(?:0|0px|1px|2px|1|infinite)$/
const JSX_LITERAL_TEXT = />\s*(\p{L}[^<>{}=()]*)</gu
const JSX_LITERAL_LABEL =
  /\b(?:aria-label|ariaLabel|closeLabel|label|title|placeholder|alt|hint|description|error)="[^"]*\p{L}/gu
const IMPORT_TARGET = /(?:\bfrom\s+|\bimport\s*\(\s*|\bimport\s+)'([^']+)'/g

const LANGUAGE_FILE = /^src\/shared\/i18n\/(?:pages\/)?[a-z]{2}$/
const LANGUAGE_READERS = /^src\/shared\/(?:i18n|test)\//

const DESIGN_PAGE = /^src\/app\/design\//
const SCREENS = /^src\/(?:app|features)\//
const SHARED_COMPONENT = /^src\/shared\/components\/\w+\/([A-Z]\w+)$/
const GUIDE_HEADING = /^### (\w+)$/gm

const lineAt = (source, index) => source.slice(0, index).split('\n').length

export function findComments(source) {
  return [...source.matchAll(STRING_OR_COMMENT)]
    .filter(({ groups }) => groups.comment !== undefined && !ALLOWED_DIRECTIVE.test(groups.comment))
    .map(({ index }) => lineAt(source, index))
}

function layerOf(path) {
  const [, layer, feature] = path.match(/^src\/(app|features|shared)(?:\/([^/]+))?/) ?? []
  return layer === undefined ? null : { layer, feature }
}

function resolveTarget(path, target) {
  if (target.startsWith('@/')) return `src/${target.slice(2)}`
  if (target.startsWith('.')) return posix.join(posix.dirname(path), target)
  return null
}

function isForbiddenImport(from, to) {
  if (from.layer === 'app' || to.layer === 'shared') return false
  if (from.layer === 'shared' || to.layer === 'app') return true
  return from.feature !== to.feature && !FEATURE_EDGES[from.feature]?.includes(to.feature)
}

function importProblem(path, from, target) {
  const resolved = resolveTarget(path, target)
  if (resolved === null) return null
  if (LANGUAGE_FILE.test(resolved) && !LANGUAGE_READERS.test(path)) {
    return `use useTexts() instead of ${target}`
  }
  const to = layerOf(resolved)
  if (to === null || !isForbiddenImport(from, to)) return null
  return `${from.feature ?? from.layer} must not import ${target}`
}

export function findImportViolations(path, source) {
  const from = layerOf(path)
  if (from === null) return []
  return [...source.matchAll(IMPORT_TARGET)]
    .map(([, target]) => importProblem(path, from, target))
    .filter((problem) => problem !== null)
}

export function findUnusedEdges(sources, edges = FEATURE_EDGES) {
  const followed = new Set(
    sources.flatMap(({ path, source }) =>
      [...source.matchAll(IMPORT_TARGET)].map(([, target]) => {
        const to = layerOf(resolveTarget(path, target) ?? '')
        return `${layerOf(path)?.feature} ${to?.feature}`
      }),
    ),
  )
  return Object.entries(edges).flatMap(([feature, targets]) =>
    targets
      .filter((target) => !followed.has(`${feature} ${target}`))
      .map((target) => `${feature} no longer imports ${target}`),
  )
}

function sharedComponentsUsedIn(area, sources) {
  const names = sources
    .filter(({ path }) => area.test(path))
    .flatMap(({ path, source }) =>
      [...source.matchAll(IMPORT_TARGET)].map(([, target]) => resolveTarget(path, target) ?? ''),
    )
    .map((target) => SHARED_COMPONENT.exec(target)?.[1])
    .filter((name) => name !== undefined)
  return [...new Set(names)].toSorted((first, second) => first.localeCompare(second))
}

export function findMissingSpecimens(sources) {
  const shown = sharedComponentsUsedIn(DESIGN_PAGE, sources)
  return sharedComponentsUsedIn(SCREENS, sources).filter((name) => !shown.includes(name))
}

export function findUndocumentedComponents(sources, guide) {
  const shown = sharedComponentsUsedIn(DESIGN_PAGE, sources)
  const documented = [...guide.matchAll(GUIDE_HEADING)].map(([, name]) => name)
  return [
    ...shown.filter((name) => !documented.includes(name)).map((name) => `${name} is missing`),
    ...documented
      .filter((name) => !shown.includes(name))
      .map((name) => `${name} is no longer shown on /design`),
  ]
}

function hasLiteralMeasure(property, value) {
  if (!TOKEN_ONLY_PROPERTIES.test(property)) return false
  const measures = value.match(LITERAL_MEASURE) ?? []
  return measures.some((measure) => !ALLOWED_MEASURE.test(measure))
}

function findDeclarationProblems(text) {
  const [, property, rawValue] = text.trim().match(/^([a-z-]+):(.+)$/) ?? []
  if (property === undefined) return []
  const value = rawValue.replace(/;$/, '').replaceAll(/var\(--[\w-]+\)/g, '')
  return [
    property === 'zoom' && 'zoom, which older iPhones ignore: use scale',
    rawValue.includes('var(--p-') && 'primitive token',
    LITERAL_COLOR.test(value) && 'literal color',
    hasLiteralMeasure(property, value) && `literal value in ${property}`,
  ].filter((problem) => problem !== false)
}

const count = (text, character) => text.split(character).length - 1

export function findCssViolations(source) {
  const violations = []
  let hoverMediaDepth = 0
  let depth = 0
  source.split('\n').forEach((text, index) => {
    const line = index + 1
    if (/@media\s*\(hover:\s*hover\)/.test(text)) hoverMediaDepth = depth + 1
    if (/:hover/.test(text) && hoverMediaDepth === 0) {
      violations.push(`line ${line}: :hover must live in @media (hover: hover)`)
    }
    depth += count(text, '{') - count(text, '}')
    if (hoverMediaDepth > depth) hoverMediaDepth = 0
    for (const problem of findDeclarationProblems(text)) violations.push(`line ${line}: ${problem}`)
  })
  return violations
}

export function findLiteralJsxText(source) {
  const lines = new Set()
  for (const match of source.matchAll(JSX_LITERAL_TEXT)) {
    lines.add(lineAt(source, match.index + match[0].indexOf(match[1])))
  }
  for (const match of source.matchAll(JSX_LITERAL_LABEL)) {
    lines.add(lineAt(source, match.index))
  }
  return [...lines].toSorted((first, second) => first - second)
}

const TOKEN_DEFINITION = /(?<![\w-])'?(--[\w-]+)'?:/g
const TOKEN_USE = /var\((--[\w-]+)\s*[,)]/g

export function findUnknownTokens(sources) {
  const known = new Set(
    sources.flatMap(({ source }) => [...source.matchAll(TOKEN_DEFINITION)].map(([, name]) => name)),
  )
  return sources.flatMap(({ path, source }) =>
    [...source.matchAll(TOKEN_USE)]
      .filter(([, name]) => !known.has(name))
      .map(({ index, 1: name }) => ({
        path,
        message: `line ${lineAt(source, index)}: ${name} is not defined`,
      })),
  )
}
