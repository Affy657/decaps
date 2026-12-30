import styles from './Ghosts.module.css'

const LENGTHS = { full: '100%', long: '75%', medium: '55%', short: '35%' }

type GhostLineProps = { readonly length?: keyof typeof LENGTHS }

export function GhostLine({ length = 'medium' }: GhostLineProps) {
  return (
    <span className={styles.line} style={{ '--ghost-length': LENGTHS[length] }}>
      <span className={styles.words} />
    </span>
  )
}
