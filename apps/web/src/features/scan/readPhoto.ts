import { firstGtin, type Gtin } from '@/shared/domain/gtin'
import { createDetector, pickEngine } from './detector'

async function openPicture(file: Blob): Promise<ImageBitmap | null> {
  try {
    return await createImageBitmap(file)
  } catch {
    return null
  }
}

export async function readPhoto(file: Blob): Promise<Gtin | null> {
  const detector = await createDetector(await pickEngine())
  const picture = await openPicture(file)
  if (picture === null) return null
  try {
    return firstGtin(await detector.detect(picture))
  } finally {
    picture.close()
  }
}
