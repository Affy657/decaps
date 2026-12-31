import { useState } from 'react'
import type { BeerFormat } from '@/shared/domain/format'
import type { Shot } from './beerShot'
import { aimedContainerOf } from './photoProblem'
import { useTakenPhoto } from './useTakenPhoto'

export type BetterPhotoStep = 'aiming' | 'doubtful' | 'settled'

export function useBetterPhoto(format: BeerFormat) {
  const taken = useTakenPhoto(aimedContainerOf(format))
  const [isAiming, setIsAiming] = useState(false)
  const { photo, keepShot, dropPhoto } = taken
  const isDoubtful = photo !== null && photo.problem !== null
  const settledStep: BetterPhotoStep = isDoubtful ? 'doubtful' : 'settled'
  const step: BetterPhotoStep = isAiming ? 'aiming' : settledStep

  return {
    ...taken,
    step,
    aim: () => setIsAiming(true),
    keepShot: (shot: Shot) => {
      keepShot(shot)
      setIsAiming(false)
    },
    leaveCamera: () => {
      if (isDoubtful) dropPhoto()
      setIsAiming(false)
    },
  }
}

export type TakenBetterPhoto = ReturnType<typeof useBetterPhoto>
