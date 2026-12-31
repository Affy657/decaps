import type { Ref } from 'react'
import styles from './BeerOutline.module.css'

const SHAPE = 'M8 0H92Q100 0 100 8V122Q100 130 92 130H8Q0 130 0 122V8Q0 0 8 0Z'
const EVERYWHERE = 'M-2000-2000H2000V2000H-2000Z'

export function LabelOutline({ ref }: { readonly ref: Ref<SVGPathElement> }) {
  return (
    <svg className={styles.outline} viewBox="-1 -1 102 132" aria-hidden="true">
      <path className={styles.veil} d={`${EVERYWHERE}${SHAPE}`} />
      <path ref={ref} className={styles.dashes} d={SHAPE} />
    </svg>
  )
}
