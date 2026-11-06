import { posix } from 'node:path'

const FEATURE_EDGES = {
  beers: [],
  scan: ['beers'],
}

const ALLOWED_DIRECTIVE = /^\s*(oxlint-|@ts-expect-error|\/ <reference)/
const LITERAL_COLOR = /#[0-9a-f]{3,8}\b|\b(?:rgb|rgba|hsl|hsla)\(/i
const TOKEN_ONLY_PROPERTIES =
  /^(?:padding|margin|gap|row-gap|column-gap|font-size|font-weight|line-height|letter-spacing|font-family|border-radius|z-index|opacity|transition|animation)(?:-[a-z-]+)?$/
const LITERAL_MEASURE = /(?<![\w.-])\d*\.?\d+(?:px|rem|em|ms|s)?\b/
const ALLOWED_MEASURE = /^(?:0|0px|1px|2px|1|infinite)$/
const JSX_LITERAL_TEXT = />\s*([\p{L}][^<>{}=()]*)</gu
const JSX_LITERAL_LABEL =
  /\b(?:aria-label|ariaLabel|closeLabel|label|title|placeholder|alt|hint|description|error)="[^"]*\p{L}/gu
const IMPORT_TARGET = /(?:\bfrom\s+|\bimport\s*\(\s*|\bimport\s+)'([^']+)'/g

export function findComments(source) {
  const comments = []
  let quote = null
  let line = 1
  for (let index = 0; index < source.length; index += 1) {
    const character = source[index]
    if (character === '\n') line += 1
    if (quote !== null) {
      if (character === '\\') index += 1
      else if (character === quote) quote = null
      continue
    }
    if (character === '"' || character === "'" || character === '`') {
      quote = character
      continue
    }
    const next = source[index + 1]
    if (character === '/' && next === '/') {
      const end = source.indexOf('\n', index)
      const text = source.slice(index + 2, end === -1 ? undefined : end)
      if (!ALLOWED_DIRECTIVE.test(text)) comments.push(line)
      index = end === -1 ? source.length : end - 1
    } else if (character === '/' && next === '*') {
      const end = source.indexOf('*/', index)
      const text = source.slice(index + 2, end)
      if (!ALLOWED_DIRECTIVE.test(text)) comments.push(line)
      line += text.split('\n').length - 1
      index = end + 1
    }
  }
  return comments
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

export function findImportViolations(path, source) {
  const from = layerOf(path)
  if (from === null) return []
  const violations = []
  for (const [, target] of source.matchAll(IMPORT_TARGET)) {
    const resolved = resolveTarget(path, target)
    const to = resolved === null ? null : layerOf(resolved)
    if (to === null) continue
    if (from.layer === 'shared' && to.layer !== 'shared') {
      violations.push(`shared must not import ${target}`)
    }
    if (from.layer === 'features' && to.layer === 'app') {
      violations.push(`a feature must not import ${target}`)
    }
    if (from.layer === 'features' && to.layer === 'features' && from.feature !== to.feature) {
      if (!(FEATURE_EDGES[from.feature] ?? []).includes(to.feature)) {
        violations.push(`feature ${from.feature} must not import ${to.feature}`)
      }
    }
  }
  return violations
}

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
    depth += (text.match(/{/g) ?? []).length - (text.match(/}/g) ?? []).length
    if (hoverMediaDepth > depth) hoverMediaDepth = 0

    const declaration = text.match(/^\s*([a-z-]+)\s*:\s*(.+?);?\s*$/)
    if (declaration === null) return
    const [, property, rawValue] = declaration
    const value = rawValue.replace(/var\(--[\w-]+\)/g, '')
    if (rawValue.includes('var(--p-')) violations.push(`line ${line}: primitive token`)
    if (LITERAL_COLOR.test(value)) violations.push(`line ${line}: literal color`)
    if (TOKEN_ONLY_PROPERTIES.test(property)) {
      const measures = value.match(new RegExp(LITERAL_MEASURE, 'g')) ?? []
      if (measures.some((measure) => !ALLOWED_MEASURE.test(measure))) {
        violations.push(`line ${line}: literal value in ${property}`)
      }
    }
  })
  return violations
}

const lineAt = (source, index) => source.slice(0, index).split('\n').length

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
