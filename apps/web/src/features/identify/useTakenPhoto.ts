import { useEffect, useState } from 'react'

type TakenPhoto = { readonly file: Blob; readonly address: string }

export function useTakenPhoto() {
  const [photo, setPhoto] = useState<TakenPhoto | null>(null)

  useEffect(
    () => () => {
      if (photo !== null) URL.revokeObjectURL(photo.address)
    },
    [photo],
  )

  return {
    photo,
    keepPhoto: (file: Blob) => setPhoto({ file, address: URL.createObjectURL(file) }),
    dropPhoto: () => setPhoto(null),
  }
}
