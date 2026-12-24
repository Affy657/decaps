import { FillingFrames } from '@/features/beers/FrameGrid'
import { FoamPanel } from '@/shared/components/Foam/FoamPanel'
import { BEER_COLORS } from '@/shared/domain/beer'
import { useTexts } from '@/shared/i18n/useTexts'
import { FAVORITE_PLACES } from './FavoriteTiles'
import styles from './LoadingProfile.module.css'

export function LoadingProfile() {
  const texts = useTexts()
  return (
    <>
      <h2 className={styles.title}>{texts.profile.favorites}</h2>
      <div className={styles.frames}>
        <FillingFrames count={FAVORITE_PLACES} />
      </div>
      <div className={styles.colors} aria-hidden="true">
        {BEER_COLORS.map((color) => (
          <span key={color} className={styles.color} />
        ))}
      </div>
      <FoamPanel>
        <div className={styles.statistics} aria-hidden="true">
          <span className={styles.cap} />
          <span className={styles.lines} />
        </div>
      </FoamPanel>
    </>
  )
}
