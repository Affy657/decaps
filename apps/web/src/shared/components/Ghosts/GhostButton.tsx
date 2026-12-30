import styles from './Ghosts.module.css'

type GhostButtonProps = { readonly shape?: 'wide' | 'round' | 'chip' }

export function GhostButton({ shape = 'wide' }: GhostButtonProps) {
  return <span className={styles[shape]} />
}
