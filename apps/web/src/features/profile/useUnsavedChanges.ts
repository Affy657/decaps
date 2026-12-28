import { useRef } from 'react'
import { useBlocker } from 'react-router'

export function useUnsavedChanges(hasChanged: boolean) {
  const isSavedRef = useRef(false)
  const blocker = useBlocker(
    ({ currentLocation, nextLocation }) =>
      hasChanged && !isSavedRef.current && currentLocation.pathname !== nextLocation.pathname,
  )
  const markSaved = () => {
    isSavedRef.current = true
  }
  return { blocker, markSaved }
}
