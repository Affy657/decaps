import { DoneMark } from '@/features/collection/DoneMark'
import { FormatIcon } from '@/shared/components/FormatIcon/FormatIcon'
import styles from './CratePicture.module.css'

export function CratePicture({ isFilled }: { readonly isFilled: boolean }) {
  return (
    <span className={styles.crate}>
      <span className={styles.bottles}>
        <FormatIcon format="bottle33" />
        <FormatIcon format="can33" />
        <FormatIcon format="bottle33" />
      </span>
      <span className={isFilled ? styles.filledPlank : styles.plank}>
        {isFilled && <DoneMark />}
      </span>
    </span>
  )
}
