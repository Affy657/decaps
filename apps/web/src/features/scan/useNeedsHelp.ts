import { useEffect, useState } from 'react'

const HELP_AFTER_MS = 8000

export function useNeedsHelp(aiming: boolean): boolean {
  const [needsHelp, setNeedsHelp] = useState(false)

  useEffect(() => {
    if (!aiming) return undefined
    const timer = window.setTimeout(() => setNeedsHelp(true), HELP_AFTER_MS)
    return () => {
      window.clearTimeout(timer)
      setNeedsHelp(false)
    }
  }, [aiming])

  return needsHelp
}
