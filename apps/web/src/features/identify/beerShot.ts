import type { LightProblem, PhotoProblem } from '@/shared/domain/photoProblem'
import { currentSimulation } from '@/shared/simulation/simulation'
import type { Box, Framing } from './framing'
import {
  isBlurry,
  lightProblemOf,
  sharpnessOf,
  type AimedContainer,
  type Pixels,
} from './photoProblem'
import { shrinkPhoto } from './shrinkPhoto'

const SCENE_HEIGHT = 80
const PICTURE_COUNT = 5
const PAUSE_MS = 80

export type Shot = { readonly photo: Blob; readonly problem: PhotoProblem | null }
export type TakeShot = () => Promise<Shot>

type Drawable = HTMLVideoElement | ImageBitmap
type Picture = { readonly bitmap: ImageBitmap; readonly sharpness: number }

function pixelsOf(source: Drawable, area: Box, height: number): Pixels {
  const width = Math.max(1, Math.round((area.width * height) / area.height))
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const context = canvas.getContext('2d', { willReadFrequently: true })
  if (context === null) throw new Error('The browser cannot read this picture.')
  context.imageSmoothingQuality = 'high'
  context.drawImage(source, area.left, area.top, area.width, area.height, 0, 0, width, height)
  return context.getImageData(0, 0, width, height)
}

const simulatedProblem = () => currentSimulation()?.simulation.photoProblem

export function lookAtLight(
  source: Drawable,
  { beer, photo }: Framing,
  container: AimedContainer,
): LightProblem | null {
  const simulated = simulatedProblem()
  if (simulated !== undefined) return simulated === 'blurry' ? null : simulated
  const scale = SCENE_HEIGHT / photo.height
  const beerInScene = {
    left: (beer.left - photo.left) * scale,
    top: (beer.top - photo.top) * scale,
    width: beer.width * scale,
    height: beer.height * scale,
  }
  return lightProblemOf(pixelsOf(source, photo, SCENE_HEIGHT), beerInScene, container)
}

const pause = () => new Promise((resolve) => setTimeout(resolve, PAUSE_MS))

async function takePicture(video: HTMLVideoElement, { beer, photo }: Framing): Promise<Picture> {
  const bitmap = await createImageBitmap(video, photo.left, photo.top, photo.width, photo.height)
  const beerInPhoto = { ...beer, left: beer.left - photo.left, top: beer.top - photo.top }
  return { bitmap, sharpness: sharpnessOf(pixelsOf(bitmap, beerInPhoto, beer.height)) }
}

async function takeSharper(
  sharpest: Picture,
  take: () => Promise<Picture>,
  left: number,
): Promise<Picture> {
  if (left === 0) return sharpest
  await pause()
  const next = await take()
  const [kept, dropped] = next.sharpness > sharpest.sharpness ? [next, sharpest] : [sharpest, next]
  dropped.bitmap.close()
  return takeSharper(kept, take, left - 1)
}

export async function shootBeer(
  video: HTMLVideoElement,
  framing: Framing,
  container: AimedContainer,
): Promise<Shot> {
  const light = lookAtLight(video, framing, container)
  const take = () => takePicture(video, framing)
  const { bitmap, sharpness } = await takeSharper(await take(), take, PICTURE_COUNT - 1)
  const photo = await shrinkPhoto(bitmap)
  bitmap.close()
  const seen = light ?? (isBlurry(sharpness) ? 'blurry' : null)
  return { photo, problem: simulatedProblem() ?? seen }
}
