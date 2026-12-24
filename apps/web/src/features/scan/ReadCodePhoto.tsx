import { useMutation } from '@tanstack/react-query'
import { PhotoPicker } from '@/features/identify/PhotoPicker'
import type { Gtin } from '@/shared/domain/gtin'
import { useTexts } from '@/shared/i18n/useTexts'
import styles from './ReadCodePhoto.module.css'
import { readPhoto } from './readPhoto'

type ReadCodePhotoProps = {
  readonly sending?: boolean
  readonly onCode: (gtin: Gtin) => void
}

export function ReadCodePhoto({ sending = false, onCode }: ReadCodePhotoProps) {
  const { codePhoto, common } = useTexts()
  const reading = useMutation({ networkMode: 'always', mutationFn: readPhoto })

  const read = (photo: File) =>
    reading.mutate(photo, {
      onSuccess: (gtin) => {
        if (gtin !== null) onCode(gtin)
      },
    })

  return (
    <div className={styles.photo}>
      {reading.data === null && <p role="alert">{codePhoto.unread}</p>}
      {reading.isError && <p role="alert">{common.unreachable}</p>}
      <PhotoPicker
        label={codePhoto.take}
        variant="secondary"
        loading={sending || reading.isPending}
        onPick={read}
      />
    </div>
  )
}
