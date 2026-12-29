import { formOf } from '@/features/identify/additionApi'
import { redraw, type Size } from '@/features/identify/shrinkPhoto'
import { checkAnswer } from '@/shared/api/answers'
import { apiClient } from '@/shared/api/client'
import { ApiError } from '@/shared/api/errors'
import type { BeerFormat } from '@/shared/domain/format'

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

export async function replaceCatalogPhoto(
  beer: string,
  format: BeerFormat,
  photo: File,
): Promise<void> {
  checkAnswer(
    await apiClient.PUT('/admin/beers/{beer}/formats/{format}/photo', {
      params: { path: { beer, format } },
      body: await catalogSizesOf(photo),
      bodySerializer: formOf,
    }),
  )
}

export async function replaceExtraPhoto(extra: string, photo: File): Promise<void> {
  checkAnswer(
    await apiClient.PUT('/admin/extras/{extra}/photo', {
      params: { path: { extra } },
      body: await catalogSizesOf(photo),
      bodySerializer: formOf,
    }),
  )
}
