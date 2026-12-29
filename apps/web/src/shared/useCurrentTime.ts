import { useState } from 'react'

export function useCurrentTime(readAt: number): number {
  const [now, setNow] = useState(() => Date.now())
  if (readAt > now) setNow(readAt)
  return now
}
