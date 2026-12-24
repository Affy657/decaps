import { expect, test, type Page } from '@playwright/test'
import { drawBarcode } from './barcode'

const INVENTED_CODE = '2000000000015'
const LIVE_ATTEMPTS = 6

type Scene = { barcodeUrl: string; tilt: number; qrCodeUrl?: string }

async function readLive(page: Page, scene: Scene): Promise<string[]> {
  return page.evaluate(
    async ({ barcodeUrl, qrCodeUrl, tilt, attempts }) => {
      const detectorPath = '/src/features/scan/detector.ts'
      const { createDetector } = await import(detectorPath)
      const load = async (url: string) => {
        const image = new Image()
        image.src = url
        await image.decode()
        return image
      }
      const canvas = document.createElement('canvas')
      canvas.width = 1080
      canvas.height = 1920
      const context = canvas.getContext('2d')
      if (context === null) throw new Error('The browser cannot draw on a canvas.')
      context.fillStyle = 'white'
      context.fillRect(0, 0, canvas.width, canvas.height)
      if (qrCodeUrl !== undefined) context.drawImage(await load(qrCodeUrl), 440, 600, 200, 200)
      context.translate(540, 960)
      context.rotate((tilt * Math.PI) / 180)
      context.drawImage(await load(barcodeUrl), -240, -70, 480, 140)
      const frame = Object.assign(canvas, { videoWidth: 1080, videoHeight: 1920 })
      const detector = await createDetector('zxing')
      const values: string[] = []
      for (let attempt = 0; attempt < attempts; attempt += 1) {
        const codes: { rawValue: string }[] = await detector.detect(frame)
        values.push(...codes.map((code) => code.rawValue))
      }
      return [...new Set(values)]
    },
    { ...scene, attempts: LIVE_ATTEMPTS },
  )
}

test.beforeEach(async ({ page }) => {
  await page.goto('/')
})

for (const tilt of [0, -20, 20, -35, 35]) {
  test(`the camera reads a barcode tilted by ${tilt} degrees`, async ({ page }) => {
    const barcodeUrl = await drawBarcode(INVENTED_CODE, 'EAN13')
    expect(await readLive(page, { barcodeUrl, tilt })).toEqual([INVENTED_CODE])
  })
}

test('the camera reads a barcode next to a QR code', async ({ page }) => {
  const barcodeUrl = await drawBarcode(INVENTED_CODE, 'EAN13')
  const qrCodeUrl = await drawBarcode('https://example.com/beer', 'QRCode')
  expect(await readLive(page, { barcodeUrl, qrCodeUrl, tilt: 0 })).toContain(INVENTED_CODE)
})
