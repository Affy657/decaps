import { useRef, type ChangeEvent } from 'react'
import { Button } from '@/shared/components/Button/Button'

type PhotoPickerProps = {
  readonly label: string
  readonly variant?: 'primary' | 'secondary'
  readonly from?: 'camera' | 'files'
  readonly loading?: boolean
  readonly onPick: (photo: File) => void
}

export function PhotoPicker(props: PhotoPickerProps) {
  const { label, variant, from = 'camera', loading, onPick } = props
  const inputRef = useRef<HTMLInputElement>(null)
  const pick = ({ target }: ChangeEvent<HTMLInputElement>) => {
    const [photo] = target.files ?? []
    if (photo !== undefined) onPick(photo)
    target.value = ''
  }
  return (
    <>
      <input
        ref={inputRef}
        hidden
        type="file"
        accept="image/*"
        capture={from === 'camera' ? 'environment' : undefined}
        aria-label={label}
        onChange={pick}
      />
      <Button
        fullWidth
        variant={variant ?? 'primary'}
        loading={loading ?? false}
        onClick={() => inputRef.current?.click()}
      >
        {label}
      </Button>
    </>
  )
}
