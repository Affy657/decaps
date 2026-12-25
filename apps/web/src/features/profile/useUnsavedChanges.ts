import { useRef } from 'react'
import { useBlocker } from 'react-router'

export function useUnsavedChanges(hasChanged: boolean) {
  const isSavedRef = useRef(false)
  const blocker = useBlocker(() => hasChanged && !isSavedRef.current)
  const markSaved = () => {
    isSavedRef.current = true
  }
  return { blocker, markSaved }
}
