import { Spinner } from '@/shared/components/Spinner/Spinner'
import { StickerTitle } from '@/shared/components/StickerTitle/StickerTitle'
import { useTexts } from '@/shared/i18n/useTexts'
import styles from './Viewfinder.module.css'

type ViewfinderProps = { readonly aiming: boolean }

export function Viewfinder({ aiming }: ViewfinderProps) {
  const texts = useTexts()
  return (
    <div className={styles.viewfinder}>
      <div className={styles.instructions}>
        <StickerTitle>{texts.scan.aim}</StickerTitle>
        <p className={styles.hint}>{texts.scan.aimHint}</p>
      </div>
      <div className={styles.window}>
        <span className={styles.corners} aria-hidden="true" />
        {aiming ? (
          <span className={styles.line} aria-hidden="true" />
        ) : (
          <Spinner size="lg" ariaLabel={texts.common.loading} />
        )}
      </div>
    </div>
  )
}
