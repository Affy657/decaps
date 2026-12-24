import { formOf } from '@/features/identify/additionApi'
import { redraw, type Size } from '@/features/identify/shrinkPhoto'
import { checkAnswer } from '@/shared/api/answers'
import { apiClient } from '@/shared/api/client'
import { ApiError } from '@/shared/api/errors'

const SMALL_HEIGHT = 320
const LARGE_HEIGHT = 960

const tall =
  (height: number) =>
  (picture: Size): Size => ({
    width: Math.round((picture.width * height) / picture.height),
    height,
  })

async function catalogSizesOf(photo: File) {
  try {
    const [small, large] = await Promise.all([
      redraw(photo, tall(SMALL_HEIGHT)),
      redraw(photo, tall(LARGE_HEIGHT)),
    ])
    return { small, large }
  } catch {
    throw new ApiError(400, 'invalidPhoto')
  }
}

export async function replaceCatalogPhoto(beer: string, photo: File): Promise<void> {
  checkAnswer(
    await apiClient.PUT('/admin/beers/{beer}/photo', {
      params: { path: { beer } },
      body: await catalogSizesOf(photo),
      bodySerializer: formOf,
    }),
  )
}
