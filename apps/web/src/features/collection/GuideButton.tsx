import { useState, type ReactNode } from 'react'
import { GuideSheet } from './GuideSheet'

type GuideButtonProps = {
  readonly className: string | undefined
  readonly title: string
  readonly label: ReactNode
  readonly children: ReactNode
}

export function GuideButton({ className, title, label, children }: GuideButtonProps) {
  const [isOpen, setIsOpen] = useState(false)
  return (
    <>
      <button type="button" className={className} onClick={() => setIsOpen(true)}>
        {label}
      </button>
      <GuideSheet open={isOpen} title={title} onClose={() => setIsOpen(false)}>
        {children}
      </GuideSheet>
    </>
  )
}
