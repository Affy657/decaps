import { execFileSync } from 'node:child_process'
import { mkdirSync, readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { join } from 'node:path'
import { chromium, devices, webkit } from '@playwright/test'

const APP_URL = process.env.APP_URL ?? 'http://localhost:5183/'
const KNOWN_CODE = '2000000000015'
const RESULT_TIMEOUT_MS = 20_000
const READ_LOGS = [
  'pnpm',
  '--silent',
  'aspire',
  'logs',
  'api',
  '--non-interactive',
  '--format',
  'Json',
]
const ANDROID = { name: 'android', browserType: chromium, device: 'Pixel 7' }
const IPHONE = { name: 'iphone', browserType: webkit, device: 'iPhone 15' }

function installFakeCamera(barcodeUrl) {
  const openFakeCamera = async () => {
    const barcode = new Image()
    barcode.src = barcodeUrl
    await barcode.decode()
    const canvas = document.createElement('canvas')
    canvas.width = 1080
    canvas.height = 1920
    const context = canvas.getContext('2d')
    if (context === null) throw new Error('The browser cannot draw on a canvas.')
    const draw = () => {
      context.fillStyle = 'white'
      context.fillRect(0, 0, canvas.width, canvas.height)
      context.imageSmoothingEnabled = false
      context.drawImage(barcode, 240, 400, 600, 300)
    }
    draw()
    setInterval(draw, 50)
    return canvas.captureStream(20)
  }
  Object.defineProperty(navigator, 'mediaDevices', { value: { getUserMedia: openFakeCamera } })
}

async function drawBarcode(code) {
  const requireFromWeb = createRequire(join(process.cwd(), 'apps/web/package.json'))
  const { prepareZXingModule, writeBarcode } = requireFromWeb('zxing-wasm/writer')
  const wasmBinary = readFileSync(requireFromWeb.resolve('zxing-wasm/writer/zxing_writer.wasm'))
  prepareZXingModule({ overrides: { wasmBinary } })
  const { svg, error } = await writeBarcode(code, { format: 'EAN13' })
  if (error) throw new Error(error)
  return `data:image/svg+xml,${encodeURIComponent(svg)}`
}

function readSignInCode() {
  const [command, ...options] = READ_LOGS
  const logs = execFileSync(command, options, { encoding: 'utf8', maxBuffer: 100_000_000 })
  const code = [...logs.matchAll(/Sign-in code: (\d{6})/g)].at(-1)?.[1]
  if (code === undefined) throw new Error('No sign-in code in the logs of the API.')
  return code
}

async function signUp(page, name) {
  const post = async (path, data) => {
    const headers = { origin: new URL(APP_URL).origin }
    const response = await page.request.post(new URL(path, APP_URL).href, { data, headers })
    if (!response.ok()) throw new Error(`${path}: ${response.status()} ${await response.text()}`)
  }
  const username = `${name}${Date.now() % 1_000_000}`
  const email = `${username}@example.com`
  const language = 'french'
  await post('/api/auth/codes', { email, language, invitation: 'development-invitation' })
  await post('/api/auth/sessions', { email, code: readSignInCode() })
  await post('/api/me', { username, badgeColor: 'green', language, adultConfirmed: true })
}

async function waitForStillScreen() {
  await document.fonts.ready
  await Promise.all([...document.images].map((image) => image.decode()))
  await Promise.all(document.getAnimations().map((animation) => animation.finished))
}

async function scan({ name, browserType, device }, { code, barcodeUrl, folder }) {
  const browser = await browserType.launch()
  try {
    const context = await browser.newContext({
      ...devices[device],
      reducedMotion: 'reduce',
      serviceWorkers: 'block',
    })
    const page = await context.newPage()
    const problems = []
    page.on('console', (message) => {
      if (message.type() === 'error') problems.push(message.text())
    })
    page.on('pageerror', (error) => problems.push(error.message))
    await page.addInitScript(installFakeCamera, barcodeUrl)
    await signUp(page, name)
    await page.goto(new URL('/app/scan', APP_URL).href)
    const answer = page.waitForResponse((response) => /\/api\/codes\/\d+$/.test(response.url()), {
      timeout: RESULT_TIMEOUT_MS,
    })
    await page.getByRole('button').first().click()
    const response = await answer
    await page.getByRole('heading', { level: 1 }).waitFor()
    await page.evaluate(waitForStillScreen)
    const screenshot = join(folder, `scan-${code}-${name}.png`)
    await page.screenshot({ path: screenshot })
    const heading = await page.getByRole('heading').first().textContent()
    process.stdout.write(`${name}: ${response.status()} "${heading}" ${screenshot}\n`)
    for (const problem of problems) process.stdout.write(`${name}: console error: ${problem}\n`)
  } finally {
    await browser.close()
  }
}

const [folder, code = KNOWN_CODE] = process.argv.slice(2)
if (!folder) throw new Error('Usage: node scan.mjs <screenshot folder> [EAN-13 code]')
mkdirSync(folder, { recursive: true })
const barcodeUrl = await drawBarcode(code)
await scan(ANDROID, { code, barcodeUrl, folder })
await scan(IPHONE, { code, barcodeUrl, folder })
