import type { Size } from './shrinkPhoto'

export type Box = Size & { readonly left: number; readonly top: number }

export type Framing = {
  readonly beer: Box
  readonly around: Box
}

const ROOM_AROUND = 1.2
const AROUND_RATIO = 3 / 4

function centeredOn(box: Box, { width, height }: Size): Box {
  return {
    left: box.left + (box.width - width) / 2,
    top: box.top + (box.height - height) / 2,
    width,
    height,
  }
}

function within(picture: Size, box: Box): Box {
  const left = Math.max(0, Math.round(box.left))
  const top = Math.max(0, Math.round(box.top))
  return {
    left,
    top,
    width: Math.min(picture.width, Math.round(box.left + box.width)) - left,
    height: Math.min(picture.height, Math.round(box.top + box.height)) - top,
  }
}

export function framingOf(picture: Size, view: Box, outline: Box): Framing {
  const scale = Math.max(view.width / picture.width, view.height / picture.height)
  const seenWidth = view.width / scale
  const seenHeight = view.height / scale
  const beer = {
    left: (picture.width - seenWidth) / 2 + (outline.left - view.left) / scale,
    top: (picture.height - seenHeight) / 2 + (outline.top - view.top) / scale,
    width: outline.width / scale,
    height: outline.height / scale,
  }
  const height = beer.height * ROOM_AROUND
  const room = { width: Math.max(height * AROUND_RATIO, beer.width * ROOM_AROUND), height }
  return { beer: within(picture, beer), around: within(picture, centeredOn(beer, room)) }
}
