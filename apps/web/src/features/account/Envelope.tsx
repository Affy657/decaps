import { clsx } from 'clsx'
import { X } from 'lucide-react'
import { useState } from 'react'
import { Cap } from '@/shared/components/Cap/Cap'
import { vibrate } from '@/shared/feedback/vibrations'
import { useTexts } from '@/shared/i18n/useTexts'
import styles from './Envelope.module.css'

type EnvelopeProps = {
  readonly expired?: boolean
}

export function Envelope({ expired = false }: EnvelopeProps) {
  const { common } = useTexts()
  const [shakes, setShakes] = useState(0)
  const shake = () => {
    vibrate('shake')
    setShakes(shakes + 1)
  }
  return (
    <div
      key={shakes}
      className={clsx(styles.envelope, shakes > 0 && styles.shaken)}
      aria-hidden="true"
      onClick={shake}
    >
      <svg className={styles.paper} viewBox="0 0 266 190">
        <rect className={styles.back} x="2" y="2" width="262" height="186" rx="22" />
        <path className={styles.fold} d="M12 178L108 88M254 178L158 88" />
        <path className={styles.flap} d="M10 12L118 104q15 12 30 0L256 12" />
      </svg>
      <span className={styles.seal}>
        <Cap tone={expired ? 'red' : 'brown'}>
          {expired ? (
            <X className={styles.cross} />
          ) : (
            <span className={styles.brand}>{common.appName}</span>
          )}
        </Cap>
      </span>
    </div>
  )
}
