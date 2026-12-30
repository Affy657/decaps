import { useEffect, useState, type RefObject } from 'react'

export function useOpenedHere(placeRef: RefObject<HTMLElement | null>) {
  const [isOpen, setIsOpen] = useState(false)

  useEffect(() => {
    if (!isOpen) return undefined
    const leave = ({ target }: Event) => {
      if (target instanceof Node && placeRef.current?.contains(target) !== true) setIsOpen(false)
    }
    document.addEventListener('pointerdown', leave)
    document.addEventListener('focusin', leave)
    return () => {
      document.removeEventListener('pointerdown', leave)
      document.removeEventListener('focusin', leave)
    }
  }, [isOpen, placeRef])

  return { isOpen, open: () => setIsOpen(true), close: () => setIsOpen(false) }
}
