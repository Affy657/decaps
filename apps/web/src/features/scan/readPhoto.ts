import { createDetector, pickEngine } from './detector'
import { firstUsefulCode, type ScannedCode } from './scannedCode'

async function openPicture(file: Blob): Promise<ImageBitmap | null> {
  try {
    return await createImageBitmap(file)
  } catch {
    return null
  }
}

export async function readPhoto(file: Blob): Promise<ScannedCode | null> {
  const detector = await createDetector(await pickEngine())
  const picture = await openPicture(file)
  if (picture === null) return null
  try {
    return firstUsefulCode(await detector.detect(picture))
  } finally {
    picture.close()
  }
}
