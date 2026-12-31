import { WordedError } from '@/shared/api/problem'
import type { Texts } from '@/shared/i18n/texts'

const SIDE = 512
const QUALITY = 0.85
const JPEG = 'image/jpeg'

export class UnreadablePhoto extends WordedError {
  textIn(texts: Texts): string {
    return texts.errors.invalidPhoto
  }
}

async function open(picture: Blob): Promise<ImageBitmap> {
  try {
    return await createImageBitmap(picture)
  } catch (cause) {
    throw new UnreadablePhoto('The browser cannot open this photo.', { cause })
  }
}

function drawMiddle(picture: ImageBitmap): HTMLCanvasElement {
  const { width, height } = picture
  const side = Math.min(width, height)
  const canvas = document.createElement('canvas')
  canvas.width = SIDE
  canvas.height = SIDE
  const context = canvas.getContext('2d')
  if (context === null) throw new UnreadablePhoto('The browser cannot draw this photo.')
  context.fillStyle = 'white'
  context.fillRect(0, 0, SIDE, SIDE)
  context.drawImage(picture, (width - side) / 2, (height - side) / 2, side, side, 0, 0, SIDE, SIDE)
  return canvas
}

export async function squarePhoto(picture: Blob): Promise<Blob> {
  const opened = await open(picture)
  try {
    const canvas = drawMiddle(opened)
    const photo = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, JPEG, QUALITY))
    if (photo === null) throw new UnreadablePhoto('The browser cannot write this photo.')
    return photo
  } finally {
    opened.close()
  }
}
