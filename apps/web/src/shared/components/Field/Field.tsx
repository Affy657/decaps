import type { ReactNode } from 'react'
import { useId } from 'react'
import styles from './Field.module.css'

type ControlProps = {
  id: string
  className: string | undefined
  'aria-describedby': string | undefined
  'aria-invalid': true | undefined
}

type FieldProps = {
  label: string
  hint?: string
  error?: string
  children: (control: ControlProps) => ReactNode
}

export function Field({ label, hint, error, children }: FieldProps) {
  const id = useId()
  const descriptionId = `${id}-description`
  const description = error ?? hint

  return (
    <div className={styles.field}>
      <label htmlFor={id} className={styles.label}>
        {label}
      </label>
      {children({
        id,
        className: styles.control,
        'aria-describedby': description === undefined ? undefined : descriptionId,
        'aria-invalid': error === undefined ? undefined : true,
      })}
      {description !== undefined && (
        <p id={descriptionId} className={error === undefined ? styles.hint : styles.error}>
          {description}
        </p>
      )}
    </div>
  )
}
