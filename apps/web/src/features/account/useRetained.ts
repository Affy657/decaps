import { useEffect, useState } from 'react'

const PATIENCE_MS = 2000

export function useRetained() {
  const [departure, setDeparture] = useState<'none' | 'tried' | 'refused'>('none')

  useEffect(() => {
    if (departure !== 'tried') return undefined
    const timer = setTimeout(() => setDeparture('refused'), PATIENCE_MS)
    const stopOnceGone = () => {
      if (document.visibilityState === 'hidden') setDeparture('none')
    }
    document.addEventListener('visibilitychange', stopOnceGone)
    return () => {
      clearTimeout(timer)
      document.removeEventListener('visibilitychange', stopOnceGone)
    }
  }, [departure])

  return {
    isRetained: departure === 'refused',
    leave: () => setDeparture('tried'),
    forget: () => setDeparture('none'),
  }
}
