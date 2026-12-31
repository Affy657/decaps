import { ZoomIn } from 'lucide-react'
import { useState } from 'react'
import { Sheet } from '@/shared/components/Sheet/Sheet'
import { useTexts } from '@/shared/i18n/useTexts'
import { AdditionPhoto } from './AdditionPhoto'
import styles from './EnlargeablePhoto.module.css'
import { useAdminTexts } from './useAdminTexts'

type EnlargeablePhotoProps = {
  readonly photo: string
  readonly name: string
  readonly side?: 'front' | 'back'
}

export function EnlargeablePhoto({ photo, name, side = 'front' }: EnlargeablePhotoProps) {
  const { common } = useTexts()
  const admin = useAdminTexts()
  const { enlarge, sent } =
    side === 'front'
      ? { enlarge: admin.enlargePhoto, sent: admin.sentPhoto }
      : { enlarge: admin.enlargeBackPhoto, sent: admin.sentBackPhoto }
  const [open, setOpen] = useState(false)
  return (
    <>
      <button
        type="button"
        className={styles.small}
        aria-label={enlarge}
        onClick={() => setOpen(true)}
      >
        <AdditionPhoto photo={photo} />
        <span className={styles.hint} aria-hidden="true">
          <ZoomIn />
        </span>
      </button>
      <Sheet open={open} title={name} closeLabel={common.close} onClose={() => setOpen(false)}>
        <img className={styles.large} src={photo} alt={sent} />
      </Sheet>
    </>
  )
}
