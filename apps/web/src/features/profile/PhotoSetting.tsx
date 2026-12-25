import { Camera, Image, Trash2, type LucideIcon } from 'lucide-react'
import { useState, type ChangeEvent } from 'react'
import { Problem } from '@/features/account/Problem'
import { useRemovePhoto, useReplacePhoto } from '@/features/account/useProfile'
import { Card } from '@/shared/components/Card/Card'
import { IconButton } from '@/shared/components/IconButton/IconButton'
import { Sheet } from '@/shared/components/Sheet/Sheet'
import { Spinner } from '@/shared/components/Spinner/Spinner'
import { useTexts } from '@/shared/i18n/useTexts'
import styles from './PhotoSetting.module.css'

type PictureInputProps = {
  readonly icon: LucideIcon
  readonly label: string
  readonly camera?: 'user'
  readonly onPick: (picture: File) => void
}

function PictureInput({ icon: Icon, label, camera, onPick }: PictureInputProps) {
  const pick = ({ target }: ChangeEvent<HTMLInputElement>) => {
    const [picture] = target.files ?? []
    if (picture !== undefined) onPick(picture)
    target.value = ''
  }
  return (
    <Card>
      <label className={styles.option}>
        <input
          type="file"
          accept="image/*"
          capture={camera}
          className={styles.input}
          onChange={pick}
        />
        <Icon className={styles.icon} aria-hidden="true" />
        {label}
      </label>
    </Card>
  )
}

export function PhotoSetting({ hasPhoto }: { readonly hasPhoto: boolean }) {
  const { common, profilePhoto } = useTexts()
  const [open, setOpen] = useState(false)
  const replacing = useReplacePhoto()
  const removing = useRemovePhoto()
  const isPending = replacing.isPending || removing.isPending

  const start = () => {
    replacing.reset()
    removing.reset()
    setOpen(true)
  }
  const close = () => setOpen(false)
  const replace = (picture: File) => {
    removing.reset()
    replacing.mutate(picture, { onSuccess: close })
  }
  const remove = () => {
    replacing.reset()
    removing.mutate(undefined, { onSuccess: close })
  }

  return (
    <div className={styles.setting}>
      <IconButton icon={Camera} ariaLabel={profilePhoto.change} variant="raised" onClick={start} />
      <Sheet
        open={open}
        title={profilePhoto.title}
        info={{ ariaLabel: common.about(profilePhoto.title), text: profilePhoto.text }}
        closeLabel={common.close}
        onClose={close}
      >
        <fieldset className={styles.options} disabled={isPending} aria-label={profilePhoto.title}>
          <PictureInput icon={Camera} label={profilePhoto.take} camera="user" onPick={replace} />
          <PictureInput icon={Image} label={profilePhoto.pick} onPick={replace} />
          {hasPhoto && (
            <Card>
              <button type="button" className={styles.remove} onClick={remove}>
                <Trash2 className={styles.icon} aria-hidden="true" />
                {profilePhoto.remove}
              </button>
            </Card>
          )}
        </fieldset>
        {isPending && (
          <div className={styles.pending}>
            <Spinner ariaLabel={common.loading} />
          </div>
        )}
        <Problem error={replacing.error ?? removing.error} />
      </Sheet>
    </div>
  )
}
