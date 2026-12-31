import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import {
  findComments,
  findCssViolations,
  findImportViolations,
  findLiteralJsxText,
  findMissingSpecimens,
  findUndocumentedComponents,
  findUnknownTokens,
  findUnusedEdges,
} from './architecture-rules.mjs'

describe('findUnusedEdges', () => {
  const edges = { beers: [], scan: ['beers'] }

  it('accepts an edge that one file follows', () => {
    const sources = [
      { path: 'src/features/scan/a.ts', source: "import { x } from '@/features/beers/x'" },
    ]
    assert.deepEqual(findUnusedEdges(sources, edges), [])
  })

  it('refuses an edge that no file follows', () => {
    const sources = [
      { path: 'src/features/scan/a.ts', source: "import { x } from '@/shared/x'" },
      { path: 'src/features/beers/a.ts', source: "import { x } from '@/features/beers/x'" },
      { path: 'src/app/a.ts', source: "import { x } from '@/features/beers/x'" },
    ]
    assert.deepEqual(findUnusedEdges(sources, edges), ['scan no longer imports beers'])
  })
})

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

  it('refuses a dynamic import of a feature from shared', () => {
    const source = "const load = () => import('@/features/scan/x')"
    assert.equal(findImportViolations('src/shared/a.ts', source).length, 1)
  })

  it('refuses a re-export of a feature from shared', () => {
    const source = "export { x } from '@/features/scan/x'"
    assert.equal(findImportViolations('src/shared/a.ts', source).length, 1)
  })

  it('refuses a relative import that leaves shared', () => {
    const source = "import { x } from '../../../features/scan/x'"
    assert.equal(findImportViolations('src/shared/components/A/A.tsx', source).length, 1)
  })

  it('refuses a relative import of the app layer from a feature', () => {
    const source = "import { x } from '../../app/routes'"
    assert.equal(findImportViolations('src/features/scan/a.ts', source).length, 1)
  })

  it('refuses a component that reads one language directly', () => {
    const source = "import { fr } from '@/shared/i18n/fr'"
    assert.deepEqual(findImportViolations('src/app/pages/A.tsx', source), [
      'use useTexts() instead of @/shared/i18n/fr',
    ])
  })

  it('refuses a page that reads its texts in one language directly', () => {
    const source = "import { fr } from '@/shared/i18n/pages/fr'"
    assert.equal(findImportViolations('src/app/pages/A.tsx', source).length, 1)
  })

  it('refuses a language read from another folder of shared', () => {
    const source = "import { en } from '../i18n/en'"
    assert.equal(findImportViolations('src/shared/api/a.ts', source).length, 1)
  })

  it('lets the language loader and the tests read a language', () => {
    const source = "import { fr } from './fr'\nimport { en } from '../i18n/en'"
    assert.deepEqual(findImportViolations('src/shared/i18n/texts.ts', source), [])
    assert.deepEqual(findImportViolations('src/shared/test/withTexts.tsx', source), [])
  })

  it('accepts a relative import inside a layer', () => {
    const source = "import { x } from '../../domain/rating'"
    assert.deepEqual(findImportViolations('src/shared/components/A/A.tsx', source), [])
  })

  it('accepts a relative import inside a feature', () => {
    assert.deepEqual(findImportViolations('src/features/scan/a.ts', "import './b'"), [])
  })

  it('ignores packages', () => {
    assert.deepEqual(findImportViolations('src/shared/a.ts', "import x from 'react'"), [])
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

  it('refuses the zoom that older iPhones ignore', () => {
    assert.equal(findCssViolations('.a {\n  zoom: 0.8;\n}').length, 1)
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

  it('finds text on its own line', () => {
    assert.deepEqual(findLiteralJsxText('<p>\n  Bonjour tout le monde\n</p>'), [2])
  })

  it('finds a literal label', () => {
    assert.deepEqual(findLiteralJsxText('<Sheet\n  closeLabel="Fermer"\n/>'), [2])
    assert.deepEqual(findLiteralJsxText('<button aria-label="Fermer" />'), [1])
  })

  it('accepts a label coming from the messages', () => {
    assert.deepEqual(findLiteralJsxText('<button aria-label={fr.common.close} />'), [])
  })

  it('accepts technical attributes', () => {
    assert.deepEqual(findLiteralJsxText('<Button variant="secondary" tone="error" />'), [])
  })

  it('ignores generics', () => {
    const source = 'const a = useRef<HTMLDivElement>(null)\nconst b = useState<string>(value)\n'
    assert.deepEqual(findLiteralJsxText(source), [])
  })
})

const SHOWN_BUTTON = {
  path: 'src/app/design/ActionSpecimens.tsx',
  source: "import { Button } from '@/shared/components/Button/Button'",
}

const screenUsing = (name) => ({
  path: 'src/features/scan/ScanScreen.tsx',
  source: `import { ${name} } from '@/shared/components/${name}/${name}'`,
})

describe('findMissingSpecimens', () => {
  it('accepts a component that a screen uses and the design page shows', () => {
    assert.deepEqual(findMissingSpecimens([SHOWN_BUTTON, screenUsing('Button')]), [])
  })

  it('refuses a component that the design page does not show', () => {
    assert.deepEqual(findMissingSpecimens([SHOWN_BUTTON, screenUsing('Cap')]), ['Cap'])
  })

  it('ignores a part that only shared components use', () => {
    const sheet = {
      path: 'src/shared/components/Sheet/Sheet.tsx',
      source: "import { FoamEdge } from '../Foam/FoamEdge'",
    }
    assert.deepEqual(findMissingSpecimens([sheet]), [])
  })

  it('ignores what is not a component', () => {
    const screen = {
      path: 'src/features/scan/ScanScreen.tsx',
      source: "import { BAND } from '@/shared/components/Foam/foamShapes'",
    }
    assert.deepEqual(findMissingSpecimens([screen]), [])
  })
})

describe('findUndocumentedComponents', () => {
  it('accepts a guide with one heading for each component shown', () => {
    assert.deepEqual(findUndocumentedComponents([SHOWN_BUTTON], '# Guide\n\n### Button\n'), [])
  })

  it('refuses a component without its heading', () => {
    assert.deepEqual(findUndocumentedComponents([SHOWN_BUTTON], '# Guide\n\nButton'), [
      'Button is missing',
    ])
  })

  it('refuses the heading of a component that is gone', () => {
    assert.deepEqual(findUndocumentedComponents([SHOWN_BUTTON], '### Button\n\n### Toast\n'), [
      'Toast is no longer shown on /design',
    ])
  })
})

describe('findUnknownTokens', () => {
  const tokens = { path: 'tokens.css', source: ':root {\n  --space-1: 0.25rem;\n}' }

  it('accepts a token of the theme and a property set by a component', () => {
    const component = { path: 'Scan.tsx', source: "style={{ '--scale': '2' }}" }
    const style = { path: 'Scan.module.css', source: 'gap: var(--space-1);\nscale: var(--scale);' }
    assert.deepEqual(findUnknownTokens([tokens, component, style]), [])
  })

  it('accepts a name that the code completes', () => {
    const component = { path: 'Chip.tsx', source: '`var(--beer-${beerColor})`' }
    assert.deepEqual(findUnknownTokens([component]), [])
  })

  it('refuses a token that nothing defines, even with a fallback', () => {
    const style = {
      path: 'Scan.module.css',
      source: 'gap: var(--space-1);\nmargin: var(--space-12, 0);',
    }
    assert.deepEqual(findUnknownTokens([tokens, style]), [
      { path: 'Scan.module.css', message: 'line 2: --space-12 is not defined' },
    ])
  })
})
