import { Button } from '@/shared/components/Button/Button'
import { Sheet } from '@/shared/components/Sheet/Sheet'
import { useTexts } from '@/shared/i18n/useTexts'
import styles from './AbuseWarning.module.css'

type AbuseWarningProps = {
  readonly open: boolean
  readonly text: string
  readonly onSend: () => void
  readonly onClose: () => void
}

export function AbuseWarning({ open, text, onSend, onClose }: AbuseWarningProps) {
  const { abuseWarning, common } = useTexts()
  return (
    <Sheet
      open={open}
      title={abuseWarning.title}
      closeLabel={common.close}
      onClose={onClose}
      footer={
        <Button fullWidth onClick={onSend}>
          {abuseWarning.send}
        </Button>
      }
    >
      <div className={styles.warning}>
        <p>{text}</p>
        <p>{abuseWarning.honestMistake}</p>
        <dl className={styles.strikes}>
          {abuseWarning.strikes.map(({ rank, effect }) => (
            <div key={rank} className={styles.strike}>
              <dt className={styles.rank}>{rank}</dt>
              <dd>{effect}</dd>
            </div>
          ))}
        </dl>
      </div>
    </Sheet>
  )
}
