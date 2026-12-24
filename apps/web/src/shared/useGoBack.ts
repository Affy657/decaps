import { useRef } from 'react'
import { useLocation, useNavigate } from 'react-router'

const FIRST_ENTRY = 'default'

export function useGoBack(fallback: string): () => void {
  const navigate = useNavigate()
  const { key } = useLocation()
  const openedFirst = useRef(key === FIRST_ENTRY)
  return () => {
    void (openedFirst.current ? navigate(fallback) : navigate(-1))
  }
}
