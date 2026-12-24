import styles from './Foam.module.css'
import { BANK_BACK, BANK_FRONT, BANK_MIDDLE } from './foamShapes'

export function FoamBank() {
  return (
    <svg className={styles.edge} viewBox="0 406 390 112" aria-hidden="true">
      <path className={styles.shadow} d={BANK_BACK} transform="translate(0 -7)" />
      <path className={styles.shade} d={BANK_BACK} />
      <path className={styles.bankMiddle} d={BANK_MIDDLE} />
      <path className={styles.foam} d={BANK_FRONT} />
    </svg>
  )
}
