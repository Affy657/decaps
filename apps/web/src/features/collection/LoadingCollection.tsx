import { CrimpedFrame } from '@/shared/components/CrimpedFrame/CrimpedFrame'
import { useTexts } from '@/shared/i18n/useTexts'
import styles from './LoadingCollection.module.css'

const FRAMES = Array.from({ length: 9 }, (_, index) => ({
  id: index,
  style: { '--pour-delay': `${-0.7 * index}s`, '--pour-level': `${30 + ((index * 17) % 45)}%` },
}))

export function LoadingCollection() {
  const texts = useTexts()
  return (
    <>
      <output className={styles.text}>{texts.collection.loadingText}</output>
      <div className={styles.frames} aria-hidden="true">
        {FRAMES.map(({ id, style }) => (
          <div key={id} style={style}>
            <CrimpedFrame shape="portrait" look="filling" />
            <span className={styles.name} />
          </div>
        ))}
      </div>
    </>
  )
}
