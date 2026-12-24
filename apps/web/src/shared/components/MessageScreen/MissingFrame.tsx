import { CrimpedFrame } from '../CrimpedFrame/CrimpedFrame'
import styles from './MissingFrame.module.css'

export function MissingFrame() {
  return (
    <CrimpedFrame look="strongGhost">
      <span className={styles.mark} aria-hidden="true">
        {'?'}
      </span>
    </CrimpedFrame>
  )
}
