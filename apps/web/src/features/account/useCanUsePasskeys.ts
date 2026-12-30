import { useEffect, useState } from 'react'
import { canUsePasskeys } from './phonePasskeys'

export function useCanUsePasskeys(): boolean {
  const [canUse, setCanUse] = useState(false)
  useEffect(() => {
    void canUsePasskeys().then(setCanUse)
  }, [])
  return canUse
}
