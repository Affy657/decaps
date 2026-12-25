import styles from './Spray.module.css'

const DROPS = [
  { across: -40, up: 30, size: 0.9, late: 0 },
  { across: -31, up: 44, size: 1.4, late: 3 },
  { across: -24, up: 26, size: 0.7, late: 6 },
  { across: -18, up: 52, size: 1.1, late: 0 },
  { across: -11, up: 40, size: 1.6, late: 4 },
  { across: -5, up: 58, size: 0.8, late: 2 },
  { across: 4, up: 48, size: 1.3, late: 0 },
  { across: 10, up: 34, size: 0.7, late: 5 },
  { across: 16, up: 55, size: 1, late: 2 },
  { across: 23, up: 42, size: 1.5, late: 5 },
  { across: 30, up: 28, size: 0.8, late: 0 },
  { across: 39, up: 38, size: 1.2, late: 3 },
] as const

export function Spray() {
  return (
    <div className={styles.spray} aria-hidden="true">
      {DROPS.map(({ across, up, size, late }) => (
        <i
          key={across}
          className={styles.drop}
          style={{ '--across': across, '--up': up, '--size': size, '--late': late }}
        />
      ))}
    </div>
  )
}
