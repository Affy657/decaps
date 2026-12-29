import type { Page } from '@playwright/test'
import { drawBarcodePicture, type Format } from './barcode'

const HEIGHTS: Record<Format, number> = { EAN13: 300, QRCode: 600 }
const FIRST_PICTURE_DELAY_MS = 1000

async function reattachSilentCameras(page: Page): Promise<void> {
  await page.addInitScript((firstDelay) => {
    const play: (this: HTMLMediaElement) => Promise<void> = Object.getOwnPropertyDescriptor(
      HTMLMediaElement.prototype,
      'play',
    )?.value
    HTMLMediaElement.prototype.play = async function playOnceAPictureArrives() {
      const camera = this.srcObject
      let delay = firstDelay
      while (this.srcObject === camera) {
        const playing = play.call(this).then(() => true)
        const silence = new Promise<boolean>((resolve) => {
          setTimeout(() => resolve(false), delay)
        })
        if (await Promise.race([playing, silence])) return
        playing.catch(() => undefined)
        this.srcObject = null
        this.srcObject = camera
        delay *= 2
      }
    }
  }, FIRST_PICTURE_DELAY_MS)
}

type Filmed = { readonly format?: Format; readonly background?: string }

export async function showToCamera(
  page: Page,
  code: string,
  { format = 'EAN13', background = 'white' }: Filmed = {},
): Promise<void> {
  await reattachSilentCameras(page)
  await page.addInitScript(
    ({ picture, height, color }) => {
      const barcodeUrl = URL.createObjectURL(new Blob([picture], { type: 'image/svg+xml' }))
      const getUserMedia = async () => {
        const barcode = new Image()
        barcode.src = barcodeUrl
        await barcode.decode()
        const canvas = document.createElement('canvas')
        canvas.width = 1080
        canvas.height = 1920
        const context = canvas.getContext('2d')
        if (context === null) throw new Error('The browser cannot draw on a canvas.')
        setInterval(() => {
          context.fillStyle = color
          context.fillRect(0, 0, canvas.width, canvas.height)
          context.imageSmoothingEnabled = false
          context.drawImage(barcode, 240, 400, 600, height)
          context.fillStyle = 'black'
          for (const top of [1040, 1120, 1200]) context.fillRect(340, top, 400, 40)
        }, 50)
        return canvas.captureStream(20)
      }
      Object.defineProperty(navigator, 'mediaDevices', { value: { getUserMedia } })
    },
    { picture: await drawBarcodePicture(code, format), height: HEIGHTS[format], color: background },
  )
}
