import { useEffect, useState } from 'react'

const SETTLING_TIME = 250

export function useSettled(value: string): string {
  const [settled, setSettled] = useState(value)
  useEffect(() => {
    const timer = setTimeout(() => setSettled(value), SETTLING_TIME)
    return () => clearTimeout(timer)
  }, [value])
  return settled
}
