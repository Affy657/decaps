import { useMutation } from '@tanstack/react-query'
import { Camera, ImageOff, X } from 'lucide-react'
import { useRef } from 'react'
import { Cap } from '@/shared/components/Cap/Cap'
import { IconButton } from '@/shared/components/IconButton/IconButton'
import { LightButton } from '@/shared/components/LightButton/LightButton'
import { MessageScreen } from '@/shared/components/MessageScreen/MessageScreen'
import { StickerTitle } from '@/shared/components/StickerTitle/StickerTitle'
import { vibrate } from '@/shared/feedback/vibrations'
import { focusOnMount } from '@/shared/focusOnMount'
import { useTexts } from '@/shared/i18n/useTexts'
import { cameraAtTop } from '@/shared/topOfScreen'
import { BeerOutline } from './BeerOutline'
import { lookAtLight, shootBeer, type Shot, type TakeShot } from './beerShot'
import { ContainerButton } from './ContainerButton'
import { framingOf } from './framing'
import { PhotoGuide } from './PhotoGuide'
import type { AimedContainer } from './photoProblem'
import { PhotoPicker } from './PhotoPicker'
import { shrinkPhoto } from './shrinkPhoto'
import styles from './TakePhoto.module.css'
import { useBeerCamera } from './useBeerCamera'
import { useLightCheck } from './useLightCheck'

type TakePhotoProps = {
  readonly title: string
  readonly caption?: string
  readonly container: AimedContainer
  readonly onAim: (container: AimedContainer) => void
  readonly onShot: (shot: Shot) => void
  readonly onCancel: () => void
}

export function TakePhoto({ title, caption, container, onAim, onShot, onCancel }: TakePhotoProps) {
  const texts = useTexts()
  const outlineRef = useRef<SVGPathElement>(null)
  const { videoRef, status, light, toggleLight } = useBeerCamera()
  const taking = useMutation({
    networkMode: 'always',
    mutationFn: (take: TakeShot) => take(),
  })
  const { isPending, isError: isRefused } = taking

  const aim = () => {
    const [video, outline] = [videoRef.current, outlineRef.current]
    if (video === null || outline === null) return null
    const picture = { width: video.videoWidth, height: video.videoHeight }
    const framing = framingOf(
      picture,
      video.getBoundingClientRect(),
      outline.getBoundingClientRect(),
    )
    return { video, framing }
  }
  const lightProblem = useLightCheck(status === 'ready' && !isPending, () => {
    const aimed = aim()
    return aimed && lookAtLight(aimed.video, aimed.framing, container)
  })
  const shoot = () => {
    const aimed = aim()
    if (status !== 'ready' || isPending || aimed === null) return
    vibrate('tap')
    taking.mutate(() => shootBeer(aimed.video, aimed.framing, container), { onSuccess: onShot })
  }
  const pick = (file: File) => {
    const take = async () => ({ photo: await shrinkPhoto(file), problem: null })
    if (!isPending) taking.mutate(take, { onSuccess: onShot })
  }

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
          {isRefused && <p role="alert">{texts.errors.invalidPhoto}</p>}
          <PhotoPicker label={texts.identify.pickPhoto} loading={isPending} onPick={pick} />
        </MessageScreen>
      ) : (
        <div ref={cameraAtTop} className={styles.camera}>
          <video ref={videoRef} className={styles.video} muted playsInline />
          <div className={styles.view}>
            <div className={styles.instructions}>
              <div className={styles.title}>
                <StickerTitle ref={focusOnMount}>{title}</StickerTitle>
              </div>
              {caption !== undefined && <p className={styles.caption}>{caption}</p>}
              {isRefused ? (
                <p role="alert">{texts.errors.invalidPhoto}</p>
              ) : (
                <PhotoGuide problem={lightProblem} />
              )}
            </div>
            <div className={styles.aim}>
              <BeerOutline ref={outlineRef} container={container} />
            </div>
            <div className={styles.controls}>
              <ContainerButton container="can" aimed={container} onAim={onAim} />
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
              <ContainerButton container="bottle" aimed={container} onAim={onAim} />
            </div>
            <LightButton light={light} onToggle={toggleLight} />
          </div>
        </div>
      )}
      <div className={styles.close}>
        <IconButton icon={X} ariaLabel={texts.common.close} variant="raised" onClick={onCancel} />
      </div>
    </div>
  )
}
