import { Rays } from '@/shared/components/Rays/Rays'
import styles from './DrawnPhone.module.css'

const APP_ICON = '/icon-192.png'
const PLACES = ['first', 'second', 'third', 'fourth', 'ours', 'sixth', 'seventh', 'eighth', 'ninth']

export function DrawnPhone() {
  return (
    <div className={styles.scene} aria-hidden="true">
      <Rays />
      <div className={styles.phone}>
        {PLACES.map((place) =>
          place === 'ours' ? (
            <img key={place} className={styles.ours} src={APP_ICON} alt="" />
          ) : (
            <span key={place} className={styles.icon} />
          ),
        )}
      </div>
    </div>
  )
}
