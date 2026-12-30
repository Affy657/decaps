import field from '@/shared/components/Field/Field.module.css'
import { GhostButton } from '@/shared/components/Ghosts/GhostButton'
import { GhostLine } from '@/shared/components/Ghosts/GhostLine'
import { placesOf } from '@/shared/placesOf'
import styles from './CorrectionForm.module.css'

export function GhostFields({ count }: { readonly count: number }) {
  return (
    <div className={styles.form}>
      {placesOf(count).map((place) => (
        <div key={place} className={field.field}>
          <span className={field.label}>
            <GhostLine length="short" />
          </span>
          <span className={styles.ghostControl}>
            <GhostButton />
          </span>
        </div>
      ))}
      <GhostButton />
    </div>
  )
}
