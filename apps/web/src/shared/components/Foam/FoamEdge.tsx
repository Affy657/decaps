import styles from './Foam.module.css'
import { EDGE, EDGE_SHADE, EDGE_SHADOW } from './foamShapes'

export function FoamEdge() {
  return (
    <svg className={styles.edge} viewBox="0 0 390 46" aria-hidden="true">
      <g className={styles.shadow}>
        <path d={EDGE_SHADOW} />
      </g>
      <path className={styles.shade} d={EDGE_SHADE} />
      <path className={styles.foam} d={EDGE} />
      <rect className={styles.foam} x="-10" y="44" width="410" height="4" />
    </svg>
  )
}
