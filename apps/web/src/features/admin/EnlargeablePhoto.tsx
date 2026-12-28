import { ZoomIn } from 'lucide-react'
import { useState } from 'react'
import { Sheet } from '@/shared/components/Sheet/Sheet'
import { useTexts } from '@/shared/i18n/useTexts'
import { AdditionPhoto } from './AdditionPhoto'
import styles from './EnlargeablePhoto.module.css'
import { useAdminTexts } from './useAdminTexts'

type EnlargeablePhotoProps = {
  readonly photo: string
  readonly beerName: string
}

export function EnlargeablePhoto({ photo, beerName }: EnlargeablePhotoProps) {
  const { common } = useTexts()
  const admin = useAdminTexts()
  const [open, setOpen] = useState(false)
  return (
    <>
      <button
        type="button"
        className={styles.small}
        aria-label={admin.enlargePhoto}
        onClick={() => setOpen(true)}
      >
        <AdditionPhoto photo={photo} />
        <span className={styles.hint} aria-hidden="true">
          <ZoomIn />
        </span>
      </button>
      <Sheet open={open} title={beerName} closeLabel={common.close} onClose={() => setOpen(false)}>
        <img className={styles.large} src={photo} alt={admin.sentPhoto} />
      </Sheet>
    </>
  )
}
