import { Camera } from 'lucide-react'
import { useState } from 'react'
import { ButtonLink } from '@/shared/components/Button/ButtonLink'
import { Sheet } from '@/shared/components/Sheet/Sheet'
import type { BeerFormat } from '@/shared/domain/format'
import { vibrate } from '@/shared/feedback/vibrations'
import { useTexts } from '@/shared/i18n/useTexts'
import { beerPhotoPath } from '@/shared/paths'
import { isPhotoToRetake, type CollectedBeer } from './collectedBeer'
import styles from './PhotoToRetake.module.css'

type PhotoToRetakeProps = {
  readonly beer: CollectedBeer
  readonly format: BeerFormat | undefined
}

export function PhotoToRetake({ beer, format }: PhotoToRetakeProps) {
  const { common, photoToRetake } = useTexts()
  const [isOpen, setIsOpen] = useState(false)
  if (format === undefined || !isPhotoToRetake(beer, format)) return null
  const open = () => {
    vibrate('tap')
    setIsOpen(true)
  }
  return (
    <>
      <button type="button" className={styles.label} onClick={open}>
        <Camera aria-hidden="true" />
        {photoToRetake.label}
      </button>
      <Sheet
        open={isOpen}
        title={photoToRetake.title}
        closeLabel={common.close}
        onClose={() => setIsOpen(false)}
        footer={
          <ButtonLink to={beerPhotoPath(beer.id, format)}>{photoToRetake.takeAgain}</ButtonLink>
        }
      >
        <p>{photoToRetake.why}</p>
      </Sheet>
    </>
  )
}
