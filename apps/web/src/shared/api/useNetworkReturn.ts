import { onlineManager } from '@tanstack/react-query'
import { useEffect, useState } from 'react'

export function useNetworkReturn(): boolean {
  const [isBack, setIsBack] = useState(false)

  useEffect(() => (onlineManager.isOnline() ? undefined : onlineManager.subscribe(setIsBack)), [])

  return isBack
}
