import { mkdirSync, readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { join } from 'node:path'
import { chromium, devices, webkit } from '@playwright/test'

const APP_URL = process.env.APP_URL ?? 'http://localhost:5183/'
const MEMBER = {
  username: 'Trial',
  badgeColor: 'green',
  language: 'french',
  memberSince: '2026-12-24T12:00:00Z',
}
const KNOWN_CODE = '2000000000015'
const RESULT_TIMEOUT_MS = 20_000
const PHONES = [
  { name: 'android', browserType: chromium, device: 'Pixel 7' },
  { name: 'iphone', browserType: webkit, device: 'iPhone 15' },
]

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
    await page.route(/\/api\/me$/, (route) => route.fulfill({ json: MEMBER }))
    await page.goto(new URL('/app/scan', APP_URL).href)
    const answer = page.waitForResponse((response) => response.url().includes('/api/codes/'), {
      timeout: RESULT_TIMEOUT_MS,
    })
    await page.getByRole('button').first().click()
    const response = await answer
    await page.getByRole('heading').first().waitFor()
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
await Promise.all(PHONES.map((phone) => scan(phone, { code, barcodeUrl, folder })))
