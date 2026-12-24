import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { it } from 'node:test'

it('runs the browser tests in the image of the installed Playwright version', () => {
  const { devDependencies } = JSON.parse(readFileSync('package.json', 'utf8'))
  const workflow = readFileSync('.github/workflows/ci.yml', 'utf8')
  const [, imageVersion] = workflow.match(/playwright:v([\d.]+)-/) ?? []
  assert.equal(imageVersion, devDependencies['@playwright/test'])
})
