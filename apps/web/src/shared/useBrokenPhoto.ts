import { useCallback, useEffect, useState } from 'react'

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
  useEffect(() => {
    if (broken === null) return undefined
    const tryAgain = () => setBroken(null)
    addEventListener('online', tryAgain)
    return () => removeEventListener('online', tryAgain)
  }, [broken])
  return { isBroken: address !== undefined && broken === address, watch }
}
