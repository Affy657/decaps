import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import {
  findComments,
  findCssViolations,
  findImportViolations,
  findLiteralJsxText,
} from './architecture-rules.mjs'

describe('findComments', () => {
  it('finds line and block comments with their line', () => {
    assert.deepEqual(findComments('const a = 1\n// note\n/* block */\n'), [2, 3])
  })

  it('ignores slashes inside strings', () => {
    assert.deepEqual(findComments("const url = 'https://example.com'\n"), [])
  })

  it('accepts functional directives', () => {
    assert.deepEqual(findComments('// @ts-expect-error\n// oxlint-disable-next-line\n'), [])
  })
})

describe('findImportViolations', () => {
  it('refuses a shared import of a feature', () => {
    const source = "import { x } from '@/features/scan/x'"
    assert.equal(findImportViolations('src/shared/a.ts', source).length, 1)
  })

  it('refuses a feature import of the app layer', () => {
    const source = "import { x } from '@/app/routes'"
    assert.equal(findImportViolations('src/features/scan/a.ts', source).length, 1)
  })

  it('refuses an undeclared edge between features', () => {
    const source = "import { x } from '@/features/scan/x'"
    assert.equal(findImportViolations('src/features/beers/a.ts', source).length, 1)
  })

  it('accepts a declared edge between features', () => {
    const source = "import { x } from '@/features/beers/x'"
    assert.deepEqual(findImportViolations('src/features/scan/a.ts', source), [])
  })
})

describe('findCssViolations', () => {
  it('refuses a literal color', () => {
    assert.equal(findCssViolations('.a {\n  color: #fff;\n}').length, 1)
    assert.equal(findCssViolations('.a {\n  background: rgb(0 0 0);\n}').length, 1)
  })

  it('refuses a literal spacing or radius', () => {
    assert.equal(findCssViolations('.a {\n  padding: 12px;\n}').length, 1)
    assert.equal(findCssViolations('.a {\n  border-radius: 1rem;\n}').length, 1)
  })

  it('accepts tokens, zero and hairlines', () => {
    const source = '.a {\n  padding: var(--space-2) 0;\n  margin: 0 auto;\n  border-width: 1px;\n}'
    assert.deepEqual(findCssViolations(source), [])
  })

  it('refuses a primitive token', () => {
    assert.equal(findCssViolations('.a {\n  color: var(--p-white);\n}').length, 1)
  })

  it('refuses a hover outside its media query', () => {
    assert.equal(findCssViolations('.a:hover {\n  color: var(--color-text);\n}').length, 1)
  })

  it('accepts a hover inside its media query', () => {
    const source = '@media (hover: hover) {\n  .a:hover {\n    color: var(--color-text);\n  }\n}'
    assert.deepEqual(findCssViolations(source), [])
  })
})

describe('findLiteralJsxText', () => {
  it('finds text written directly in JSX', () => {
    assert.deepEqual(findLiteralJsxText('<p>Bonjour</p>'), [1])
  })

  it('accepts text coming from the messages', () => {
    assert.deepEqual(findLiteralJsxText('<p>{fr.scan.title}</p>'), [])
  })
})
