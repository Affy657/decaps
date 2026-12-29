import { useCallback, useLayoutEffect, useRef, useState } from 'react'
import { useLocation } from 'react-router'

type Settle = (isProven: boolean) => void

export function useAskForCode() {
  const { pathname } = useLocation()
  const visit = useRef<string | null>(null)
  const waiting = useRef<Settle | null>(null)
  const [isAsking, setIsAsking] = useState(false)
  const [shownAt, setShownAt] = useState(pathname)
  if (shownAt !== pathname) {
    setShownAt(pathname)
    setIsAsking(false)
  }

  const answer = useCallback<Settle>((isProven) => {
    waiting.current?.(isProven)
    waiting.current = null
  }, [])
  const askForCode = useCallback(
    () =>
      new Promise<boolean>((resolve) => {
        answer(false)
        if (visit.current !== pathname) {
          resolve(false)
          return
        }
        waiting.current = resolve
        setIsAsking(true)
      }),
    [answer, pathname],
  )
  useLayoutEffect(() => {
    visit.current = pathname
    return () => {
      visit.current = null
      answer(false)
    }
  }, [answer, pathname])

  const settle = (isProven: boolean) => {
    answer(isProven)
    setIsAsking(false)
  }

  return { isAsking, askForCode, settle }
}
