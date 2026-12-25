import { useMutation } from '@tanstack/react-query'
import { PhotoPicker } from '@/features/identify/PhotoPicker'
import { useTexts } from '@/shared/i18n/useTexts'
import styles from './ReadCodePhoto.module.css'
import { readPhoto } from './readPhoto'
import type { ScannedCode } from './scannedCode'

type ReadCodePhotoProps = {
  readonly sending?: boolean
  readonly onCode: (code: ScannedCode) => void
}

export function ReadCodePhoto({ sending = false, onCode }: ReadCodePhotoProps) {
  const { codePhoto, common } = useTexts()
  const reading = useMutation({ networkMode: 'always', mutationFn: readPhoto })

  const read = (photo: File) =>
    reading.mutate(photo, {
      onSuccess: (code) => {
        if (code !== null) onCode(code)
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
