import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { it } from 'node:test'

const installedVersion = () =>
  JSON.parse(readFileSync('package.json', 'utf8')).devDependencies['@playwright/test']

const imageIn = (path) =>
  /mcr\.microsoft\.com\/playwright:\S+/.exec(readFileSync(path, 'utf8'))?.[0]

it('runs the browser tests in the image of the installed Playwright version', () => {
  assert.match(imageIn('.github/workflows/ci.yml') ?? '', new RegExp(`:v${installedVersion()}-`))
})

it('takes the reference screenshots in the same image, with the installed Playwright', () => {
  assert.equal(imageIn('compose.browser.yaml'), imageIn('.github/workflows/ci.yml'))
  const compose = readFileSync('compose.browser.yaml', 'utf8')
  assert.ok(compose.includes(`/playwright-core@${installedVersion()}/`))
})
