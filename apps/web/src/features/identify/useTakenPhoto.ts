import { useEffect, useState } from 'react'
import type { PhotoProblem } from '@/shared/domain/photoProblem'
import type { Shot } from './beerShot'

type TakenPhoto = {
  readonly file: Blob
  readonly address: string
  readonly problem: PhotoProblem | null
}

export function useTakenPhoto() {
  const [photo, setPhoto] = useState<TakenPhoto | null>(null)
  const address = photo?.address

  useEffect(
    () => () => {
      if (address !== undefined) URL.revokeObjectURL(address)
    },
    [address],
  )

  return {
    photo,
    keepShot: ({ photo: file, problem }: Shot) =>
      setPhoto({ file, address: URL.createObjectURL(file), problem }),
    acceptPhoto: () => setPhoto((taken) => taken && { ...taken, problem: null }),
    dropPhoto: () => setPhoto(null),
  }
}
