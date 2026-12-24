import type { Page } from '@playwright/test'
import { drawBarcodePicture } from './barcode'

export async function showToCamera(page: Page, code: string): Promise<void> {
  await page.addInitScript(
    (picture) => {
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
          context.fillStyle = 'white'
          context.fillRect(0, 0, canvas.width, canvas.height)
          context.imageSmoothingEnabled = false
          context.drawImage(barcode, 240, 400, 600, 300)
        }, 50)
        return canvas.captureStream(20)
      }
      Object.defineProperty(navigator, 'mediaDevices', { value: { getUserMedia } })
    },
    await drawBarcodePicture(code, 'EAN13'),
  )
}
