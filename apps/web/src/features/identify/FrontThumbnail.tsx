import { Check } from 'lucide-react'
import styles from './FrontThumbnail.module.css'

export function FrontThumbnail({ photoAddress }: { readonly photoAddress: string }) {
  return (
    <span className={styles.thumbnail} aria-hidden="true">
      <img className={styles.photo} src={photoAddress} alt="" />
      <Check className={styles.check} />
    </span>
  )
}
