import { useRef, type ChangeEvent } from 'react'
import { Button } from '@/shared/components/Button/Button'

type PhotoPickerProps = {
  readonly label: string
  readonly variant?: 'primary' | 'secondary'
  readonly loading?: boolean
  readonly onPick: (photo: File) => void
}

export function PhotoPicker({ label, variant, loading, onPick }: PhotoPickerProps) {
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
        capture="environment"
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
