import { clsx } from 'clsx'
import {
  BACK_ROW,
  BEADS,
  COLLAR_BODY,
  COLLAR_DRIPS,
  FRONT_ROWS,
  MIDDLE_ROW,
  type Bubble,
} from './collarShapes'
import styles from './Foam.module.css'

const SHINING_RADIUS = 4

type PuffsProps = {
  readonly row: readonly Bubble[]
  readonly edge: string | undefined
}

function Puffs({ row, edge }: PuffsProps) {
  return row.map(({ x, y, radius }) => (
    <g key={x}>
      <circle className={edge} cx={x} cy={y - 3} r={radius} />
      <circle cx={x} cy={y + 1.5} r={radius} />
    </g>
  ))
}

function Bead({ x, y, radius }: Bubble) {
  return (
    <>
      <circle className={styles.bead} cx={x} cy={y} r={radius} />
      {radius > SHINING_RADIUS && (
        <circle
          className={styles.shine}
          cx={x - radius * 0.3}
          cy={y - radius * 0.3}
          r={radius * 0.24}
        />
      )}
    </>
  )
}

export function FoamCollar() {
  return (
    <svg
      className={styles.collar}
      viewBox="0 0 390 250"
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      <g className={clsx(styles.layer, styles.back)}>
        <Puffs row={BACK_ROW} edge={styles.shadow} />
      </g>
      <g className={clsx(styles.layer, styles.middle)}>
        <path d={COLLAR_BODY} />
        <Puffs row={MIDDLE_ROW} edge={styles.shade} />
      </g>
      <g className={clsx(styles.layer, styles.front)}>
        <Puffs row={FRONT_ROWS} edge={styles.shade} />
      </g>
      <g className={clsx(styles.layer, styles.base)}>
        <path className={styles.shadow} d={COLLAR_DRIPS} transform="translate(0 5)" />
        <path d={COLLAR_DRIPS} />
        {BEADS.map((bead) => (
          <Bead key={bead.x} {...bead} />
        ))}
      </g>
    </svg>
  )
}
