import { useRef } from 'react'
import { useLocation, useNavigate } from 'react-router'

const FIRST_ENTRY = 'default'

const historyIndex = (): unknown => window.history.state?.idx

export function useGoBack(fallback: string): () => void {
  const navigate = useNavigate()
  const { key } = useLocation()
  const openedFirst = useRef(key === FIRST_ENTRY || historyIndex() === 0)
  return () => {
    if (openedFirst.current) {
      void navigate(fallback)
    } else {
      void navigate(-1)
    }
  }
}

export function useLeaveScreens(fallback: string): (screens: number) => void {
  const navigate = useNavigate()
  return (screens) => {
    const index = historyIndex()
    const behind = typeof index === 'number' ? index : 0
    if (behind >= screens) {
      void navigate(-screens)
      return
    }
    const openFallback = () => void navigate(fallback, { replace: true })
    if (behind === 0) {
      openFallback()
      return
    }
    window.addEventListener('popstate', openFallback, { once: true })
    void navigate(-behind)
  }
}
