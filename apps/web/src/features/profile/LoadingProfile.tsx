import { PileOfCaps } from '@/features/beers/PileOfCaps'
import { FoamPanel } from '@/shared/components/Foam/FoamPanel'
import { CrimpedFrame } from '@/shared/components/CrimpedFrame/CrimpedFrame'
import { BEER_COLORS } from '@/shared/domain/beer'
import { useTexts } from '@/shared/i18n/useTexts'
import { FavoriteShelf } from './FavoriteShelf'
import { FAVORITE_PLACES } from './favoriteChoice'
import styles from './LoadingProfile.module.css'
import { SectionHeading } from './SectionHeading'

export function LoadingLevel() {
  const { profile } = useTexts()
  return <output className={styles.level}>{profile.loading}</output>
}

export function LoadingProfile() {
  const { profile } = useTexts()
  return (
    <>
      <div className={styles.favorites}>
        <SectionHeading title={profile.favorites} />
        <div aria-hidden="true">
          <FavoriteShelf title={profile.favorites}>
            {Array.from({ length: FAVORITE_PLACES }, (_, place) => (
              <li key={place}>
                <CrimpedFrame shape="portrait" look="filling" />
              </li>
            ))}
          </FavoriteShelf>
        </div>
      </div>
      <div className={styles.piles} aria-hidden="true">
        {BEER_COLORS.map((color) => (
          <PileOfCaps key={color} ghost caps={[color, color]} />
        ))}
      </div>
      <FoamPanel>
        <div className={styles.statistics} aria-hidden="true">
          <span className={styles.cap} />
          <span className={styles.line} />
        </div>
      </FoamPanel>
    </>
  )
}
