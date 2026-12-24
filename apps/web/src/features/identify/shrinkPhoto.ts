const LONGEST_SIDE = 1600
const QUALITY = 0.85
const WEBP = 'image/webp'
const JPEG = 'image/jpeg'

type Size = {
  readonly width: number
  readonly height: number
}

export type PhotoSource = Blob | HTMLVideoElement

export function fittedSize({ width, height }: Size): Size {
  const scale = Math.min(1, LONGEST_SIDE / Math.max(width, height))
  return { width: Math.round(width * scale), height: Math.round(height * scale) }
}

function encode(canvas: HTMLCanvasElement, type: string): Promise<Blob | null> {
  return new Promise((resolve) => canvas.toBlob(resolve, type, QUALITY))
}

function draw(picture: ImageBitmap): HTMLCanvasElement {
  const { width, height } = fittedSize(picture)
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  canvas.getContext('2d')?.drawImage(picture, 0, 0, width, height)
  return canvas
}

export async function shrinkPhoto(source: PhotoSource): Promise<Blob> {
  const picture = await createImageBitmap(source)
  const canvas = draw(picture)
  picture.close()
  const webp = await encode(canvas, WEBP)
  const photo = webp?.type === WEBP ? webp : await encode(canvas, JPEG)
  if (photo === null) throw new Error('The browser cannot write this photo.')
  return photo
}
