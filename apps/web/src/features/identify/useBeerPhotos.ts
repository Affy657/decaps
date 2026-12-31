import { useState } from 'react'
import { useTakenPhoto } from './useTakenPhoto'

export function useBeerPhotos(isBackWanted: boolean) {
  const front = useTakenPhoto()
  const back = useTakenPhoto()
  const [isBackSkipped, setIsBackSkipped] = useState(false)
  const isBackDone = !isBackWanted || isBackSkipped || back.photo?.problem === null

  return {
    front,
    back,
    skipBack: () => setIsBackSkipped(true),
    taken:
      front.photo?.problem === null && isBackDone ? { front: front.photo, back: back.photo } : null,
    retake: () => {
      front.dropPhoto()
      back.dropPhoto()
      setIsBackSkipped(false)
    },
  }
}

export type BeerPhotos = ReturnType<typeof useBeerPhotos>
