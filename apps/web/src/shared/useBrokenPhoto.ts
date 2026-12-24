import { useCallback, useState } from 'react'

export function useBrokenPhoto(address: string | undefined) {
  const [broken, setBroken] = useState<string | null>(null)
  const watch = useCallback(
    (photo: Element | null) => {
      if (photo === null || address === undefined) return undefined
      const giveUp = () => setBroken(address)
      photo.addEventListener('error', giveUp)
      return () => photo.removeEventListener('error', giveUp)
    },
    [address],
  )
  return { isBroken: address !== undefined && broken === address, watch }
}
