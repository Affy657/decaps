import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { fileURLToPath } from 'node:url'
import parser from '@typescript-eslint/parser'
import { Linter } from 'eslint'
import { wholeCallback } from './callback-rules.mjs'

const root = fileURLToPath(new URL('..', import.meta.url))

const findingsOf = (code) =>
  new Linter({ cwd: root })
    .verify(
      code,
      {
        files: ['**/*.ts'],
        plugins: { decaps: { rules: { 'whole-callback': wholeCallback } } },
        rules: { 'decaps/whole-callback': 'error' },
        languageOptions: {
          parser,
          parserOptions: {
            projectService: { allowDefaultProject: ['*.ts'] },
            tsconfigRootDir: root,
          },
        },
      },
      'sample.ts',
    )
    .map(({ message }) => message)

const SEVERAL = 'const placed = (name: string, place: number) => `${name}${place}`\n'
const SINGLE = 'const shouted = (name: string) => name.toUpperCase()\n'

describe('wholeCallback', () => {
  it('refuses a function of several parameters given as it is', () => {
    assert.deepEqual(findingsOf(`${SEVERAL}export const names = ['a'].map(placed)`), [
      'Call placed with its arguments by name: SonarCloud refuses it given as it is to map.',
    ])
  })

  it('refuses it on every method that SonarCloud reads', () => {
    const beer = 'const kept = (name: string, place = 0) => name.length > place\n'
    assert.equal(findingsOf(`${beer}export const names = ['a'].filter(kept)`).length, 1)
  })

  it('reads a tuple as a list', () => {
    const pair = `${SEVERAL}const pair: [string, string] = ['a', 'b']\n`
    assert.equal(findingsOf(`${pair}export const names = pair.map(placed)`).length, 1)
  })

  it('accepts the arguments passed by name', () => {
    const code = `${SEVERAL}export const names = ['a'].map((name, place) => placed(name, place))`
    assert.deepEqual(findingsOf(code), [])
  })

  it('accepts a function of a single parameter', () => {
    assert.deepEqual(findingsOf(`${SINGLE}export const names = ['a'].map(shouted)`), [])
  })

  it('accepts the same name on something else than a list', () => {
    const shelf = 'const shelf = { map: (draw: typeof placed) => draw("a", 1) }\n'
    assert.deepEqual(findingsOf(`${SEVERAL}${shelf}export const name = shelf.map(placed)`), [])
  })
})
