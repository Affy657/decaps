import styles from './CratePicture.module.css'

const BOTTLES = [-11.5, 0, 11.5]

function Bottle({ x }: { readonly x: number }) {
  return (
    <g transform={`translate(${x})`}>
      <path className={styles.bottle} d="M21.4 5v6.5q-2.6 1.8-2.6 5v12h10.4v-12q0-3.2-2.6-5V5z" />
      <rect className={styles.closure} x="20.4" y="1.4" width="7.2" height="4" rx="1" />
    </g>
  )
}

export function CratePicture({ isFilled }: { readonly isFilled: boolean }) {
  const slat = isFilled ? styles.filledSlat : styles.slat
  return (
    <svg className={styles.crate} viewBox="0 0 48 44" aria-hidden="true">
      {isFilled && BOTTLES.map((x) => <Bottle key={x} x={x} />)}
      <path className={styles.gap} d="M5 18h38v23H5z" />
      <rect className={slat} x="4" y="18" width="40" height="7.5" rx="1.5" />
      <rect className={slat} x="4" y="27.5" width="40" height="13.5" rx="1.5" />
      <path className={styles.post} d="M11.5 18v23M36.5 18v23" />
    </svg>
  )
}
