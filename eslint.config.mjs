import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import parser from '@typescript-eslint/parser'
import { configs, meta, rules } from 'eslint-plugin-sonarjs'

const { ignorePatterns } = JSON.parse(
  readFileSync(new URL('.oxlintrc.json', import.meta.url), 'utf8'),
)

const config = [
  { ignores: ignorePatterns },
  {
    files: ['**/*.{ts,tsx,mjs}'],
    plugins: { sonarjs: { meta, rules } },
    rules: configs.recommended.rules,
    languageOptions: {
      parser,
      parserOptions: {
        project: [
          'tsconfig.tools.json',
          'apps/web/tsconfig.app.json',
          'apps/web/tsconfig.node.json',
          'apps/web/tsconfig.worker.json',
        ],
        tsconfigRootDir: fileURLToPath(new URL('.', import.meta.url)),
      },
    },
  },
]

export default config
