import { expect, test, type JSHandle, type Page } from '@playwright/test'
import { openAsMember, openAsVisitor } from './account'
import { drawBarcode } from './barcode'

const INVENTED_CODE = '2000000000015'
const CAMERA = { width: 1080, height: 1920 }
const PHOTO = { width: 3024, height: 4032 }
const LIVE_ATTEMPTS = 6

type Size = { width: number; height: number }
type PlacedCode = Size & { url: string; x: number; y: number; tilt: number }

async function drawPicture(
  page: Page,
  size: Size,
  codes: PlacedCode[],
): Promise<JSHandle<HTMLCanvasElement>> {
  return page.evaluateHandle(
    async ({ width, height, placedCodes }) => {
      const canvas = document.createElement('canvas')
      canvas.width = width
      canvas.height = height
      const context = canvas.getContext('2d')
      if (context === null) throw new Error('The browser cannot draw on a canvas.')
      context.fillStyle = 'white'
      context.fillRect(0, 0, width, height)
      const draw = async (code: PlacedCode) => {
        const image = new Image()
        image.src = code.url
        await image.decode()
        context.save()
        context.translate(code.x, code.y)
        context.rotate((code.tilt * Math.PI) / 180)
        context.drawImage(image, -code.width / 2, -code.height / 2, code.width, code.height)
        context.restore()
      }
      await Promise.all(placedCodes.map(draw))
      return canvas
    },
    { ...size, placedCodes: codes },
  )
}

async function readLive(page: Page, codes: PlacedCode[]): Promise<string[]> {
  const picture = await drawPicture(page, CAMERA, codes)
  return page.evaluate(
    async ({ canvas, attempts }) => {
      const detectorPath = '/src/features/scan/detector.ts'
      const { createDetector } = await import(detectorPath)
      const detector = await createDetector('zxing')
      const video = Object.assign(canvas, { videoWidth: canvas.width, videoHeight: canvas.height })
      const frames: { rawValue: string }[][] = await Promise.all(
        Array.from({ length: attempts }, () => detector.detect(video)),
      )
      return [...new Set(frames.flat().map((code) => code.rawValue))]
    },
    { canvas: picture, attempts: LIVE_ATTEMPTS },
  )
}

async function readPhotoOf(page: Page, codes: PlacedCode[]): Promise<unknown> {
  const picture = await drawPicture(page, PHOTO, codes)
  return page.evaluate(async (canvas) => {
    const readPhotoPath = '/src/features/scan/readPhoto.ts'
    const { readPhoto } = await import(readPhotoPath)
    const photo = await new Promise((resolve) => {
      canvas.toBlob(resolve, 'image/jpeg', 0.8)
    })
    return readPhoto(photo)
  }, picture)
}

test.beforeEach(async ({ page }) => {
  await openAsVisitor(page, '/')
})

for (const tilt of [0, -20, 20, -35, 35]) {
  test(`the camera reads a barcode tilted by ${tilt} degrees`, async ({ page }) => {
    const url = await drawBarcode(INVENTED_CODE, 'EAN13')
    const barcode = { url, x: 540, y: 960, width: 480, height: 140, tilt }
    expect(await readLive(page, [barcode])).toEqual([INVENTED_CODE])
  })
}

test('the camera reads a barcode next to a QR code', async ({ page }) => {
  const barcodeUrl = await drawBarcode(INVENTED_CODE, 'EAN13')
  const qrCodeUrl = await drawBarcode('https://example.com/beer', 'QRCode')
  const codes = [
    { url: barcodeUrl, x: 540, y: 960, width: 480, height: 140, tilt: 0 },
    { url: qrCodeUrl, x: 540, y: 700, width: 200, height: 200, tilt: 0 },
  ]
  expect(await readLive(page, codes)).toContain(INVENTED_CODE)
})

for (const tilt of [0, 20, -35]) {
  test(`the camera reads the QR code of a profile tilted by ${tilt} degrees`, async ({
    page,
    baseURL,
  }) => {
    await openAsMember(page, '/app/profile')
    await page.getByRole('button', { name: 'Partager mon profil' }).click()
    const code = page.getByRole('img', { name: 'QR code de ton profil' })
    const url = `data:image/png;base64,${(await code.screenshot()).toString('base64')}`
    const qrCode = { url, x: 540, y: 960, width: 400, height: 400, tilt }
    expect(await readLive(page, [qrCode])).toEqual([`${baseURL}/Adrien`])
  })
}

for (const tilt of [0, 25, 90]) {
  test(`a photo gives the barcode tilted by ${tilt} degrees`, async ({ page }) => {
    const url = await drawBarcode(INVENTED_CODE, 'EAN13')
    const barcode = { url, x: 1900, y: 2900, width: 1000, height: 300, tilt }
    expect(await readPhotoOf(page, [barcode])).toEqual({
      kind: 'beer',
      gtin: `0${INVENTED_CODE}`,
    })
  })
}

test('a photo without a barcode gives nothing', async ({ page }) => {
  expect(await readPhotoOf(page, [])).toBeNull()
})
