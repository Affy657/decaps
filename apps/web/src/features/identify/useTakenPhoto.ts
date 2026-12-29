import { useEffect, useState } from 'react'
import type { PhotoProblem } from '@/shared/domain/photoProblem'
import type { Shot } from './beerShot'
import type { AimedContainer } from './photoProblem'

type TakenPhoto = {
  readonly file: Blob
  readonly address: string
  readonly problem: PhotoProblem | null
}

export function useTakenPhoto(startsWith: AimedContainer = 'can') {
  const [container, setContainer] = useState(startsWith)
  const [photo, setPhoto] = useState<TakenPhoto | null>(null)
  const address = photo?.address

  useEffect(
    () => () => {
      if (address !== undefined) URL.revokeObjectURL(address)
    },
    [address],
  )

  return {
    container,
    aimAt: setContainer,
    photo,
    keepShot: ({ photo: file, problem }: Shot) =>
      setPhoto({ file, address: URL.createObjectURL(file), problem }),
    acceptPhoto: () => setPhoto((taken) => taken && { ...taken, problem: null }),
    dropPhoto: () => setPhoto(null),
  }
}
