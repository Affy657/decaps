import { useEffect } from 'react'

function keepScreenOn(): () => void {
  if (!('wakeLock' in navigator)) return () => undefined
  const lock = navigator.wakeLock.request('screen')
  lock.catch(() => undefined)
  return () => {
    lock.then((held) => held.release()).catch(() => undefined)
  }
}

export function useScreenAwake(isNeeded: boolean): void {
  useEffect(() => {
    if (!isNeeded) return undefined
    let letSleep = keepScreenOn()
    const askAgain = () => {
      if (document.visibilityState !== 'visible') return
      letSleep()
      letSleep = keepScreenOn()
    }
    document.addEventListener('visibilitychange', askAgain)
    return () => {
      document.removeEventListener('visibilitychange', askAgain)
      letSleep()
    }
  }, [isNeeded])
}
