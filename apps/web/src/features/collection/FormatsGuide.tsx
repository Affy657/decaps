import { Info } from 'lucide-react'
import { useState } from 'react'
import { IconButton } from '@/shared/components/IconButton/IconButton'
import { usePageTexts } from '@/shared/i18n/pageTexts'
import { useTexts } from '@/shared/i18n/useTexts'
import { InfoSheet } from '@/shared/components/WithInfo/InfoSheet'

export function FormatsGuide() {
  const { common } = useTexts()
  const { origin, formats } = usePageTexts().guide
  const [isOpen, setIsOpen] = useState(false)
  return (
    <>
      <IconButton
        icon={Info}
        ariaLabel={common.about(formats.title)}
        onClick={() => setIsOpen(true)}
      />
      <InfoSheet open={isOpen} title={formats.title} onClose={() => setIsOpen(false)}>
        <p>{formats.light}</p>
        <h3>{formats.quantity}</h3>
        <p>{formats.units}</p>
        <h3>{origin}</h3>
        <p>{formats.origin}</p>
      </InfoSheet>
    </>
  )
}
