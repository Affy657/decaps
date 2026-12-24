import styles from './TextLink.module.css'
import { PUBLISHER } from './publisher'

export function ContactLink() {
  return (
    <a className={styles.link} href={`mailto:${PUBLISHER.address}`}>
      {PUBLISHER.address}
    </a>
  )
}
