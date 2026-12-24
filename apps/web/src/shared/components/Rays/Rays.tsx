import { clsx } from 'clsx'
import { Bubbles } from './Bubbles'
import styles from './Rays.module.css'

type RaysProps = {
  readonly moving?: boolean
}

export function Rays({ moving = false }: RaysProps) {
  return (
    <div className={clsx(styles.rays, moving && styles.moving)} aria-hidden="true">
      <div className={styles.burst} />
      <Bubbles moving={moving} />
    </div>
  )
}
