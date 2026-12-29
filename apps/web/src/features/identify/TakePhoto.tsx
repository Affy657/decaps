import { useMutation } from '@tanstack/react-query'
import { Camera, ImageOff, X } from 'lucide-react'
import { AimFrame } from '@/shared/components/AimFrame/AimFrame'
import { Cap } from '@/shared/components/Cap/Cap'
import { IconButton } from '@/shared/components/IconButton/IconButton'
import { LightButton } from '@/shared/components/LightButton/LightButton'
import { MessageScreen } from '@/shared/components/MessageScreen/MessageScreen'
import { StickerTitle } from '@/shared/components/StickerTitle/StickerTitle'
import { vibrate } from '@/shared/feedback/vibrations'
import { focusOnMount } from '@/shared/focusOnMount'
import { useTexts } from '@/shared/i18n/useTexts'
import { cameraAtTop } from '@/shared/topOfScreen'
import { PhotoPicker } from './PhotoPicker'
import { shrinkPhoto, type PhotoSource } from './shrinkPhoto'
import styles from './TakePhoto.module.css'
import { useBeerCamera } from './useBeerCamera'

type TakePhotoProps = {
  readonly title: string
  readonly caption: string
  readonly onPhoto: (photo: Blob) => void
  readonly onCancel: () => void
}

export function TakePhoto({ title, caption, onPhoto, onCancel }: TakePhotoProps) {
  const texts = useTexts()
  const { videoRef, status, light, toggleLight } = useBeerCamera()
  const shrinking = useMutation({ networkMode: 'always', mutationFn: shrinkPhoto })
  const { isPending, isError: isRefused } = shrinking

  const keep = (source: PhotoSource) => {
    if (!isPending) shrinking.mutate(source, { onSuccess: onPhoto })
  }
  const shoot = () => {
    if (status !== 'ready' || videoRef.current === null) return
    vibrate('tap')
    keep(videoRef.current)
  }
  const refusal = isRefused ? texts.errors.invalidPhoto : undefined

  return (
    <div className={styles.page}>
      {status === 'failed' ? (
        <MessageScreen
          title={texts.identify.noCameraTitle}
          titleRef={focusOnMount}
          description={texts.identify.noCameraText}
          picture={
            <Cap>
              <ImageOff className={styles.icon} aria-hidden="true" />
            </Cap>
          }
        >
          {refusal !== undefined && <p role="alert">{refusal}</p>}
          <PhotoPicker label={texts.identify.pickPhoto} loading={isPending} onPick={keep} />
        </MessageScreen>
      ) : (
        <div ref={cameraAtTop} className={styles.camera}>
          <video ref={videoRef} className={styles.video} muted playsInline />
          <div className={styles.view}>
            <div className={styles.instructions}>
              <StickerTitle ref={focusOnMount}>{title}</StickerTitle>
              <p role={isRefused ? 'alert' : undefined}>{refusal ?? texts.identify.photoText}</p>
            </div>
            <LightButton light={light} onToggle={toggleLight} />
            <AimFrame shape="beer" />
            <p className={styles.caption}>{caption}</p>
            <button
              type="button"
              className={styles.shutter}
              aria-label={texts.identify.takePhoto}
              aria-busy={status === 'starting' || isPending || undefined}
              onClick={shoot}
            >
              <Cap tone="accent">
                <Camera className={styles.shutterIcon} aria-hidden="true" />
              </Cap>
            </button>
          </div>
        </div>
      )}
      <div className={styles.close}>
        <IconButton icon={X} ariaLabel={texts.common.close} variant="raised" onClick={onCancel} />
      </div>
    </div>
  )
}
