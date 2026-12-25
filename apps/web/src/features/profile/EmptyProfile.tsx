import { ScanBarcode } from 'lucide-react'
import { GhostFrames } from '@/features/beers/FrameGrid'
import type { Profile } from '@/shared/api/client'
import { MemberBadge } from '@/shared/components/Badge/MemberBadge'
import { ButtonLink } from '@/shared/components/Button/ButtonLink'
import { FoamPanel } from '@/shared/components/Foam/FoamPanel'
import { useTexts } from '@/shared/i18n/useTexts'
import { PATHS } from '@/shared/paths'
import styles from './EmptyProfile.module.css'
import { FAVORITE_PLACES } from './FavoriteTiles'
import { SentBeers } from './SentBeers'

export function EmptyProfile({ profile }: { readonly profile: Profile }) {
  const texts = useTexts()
  return (
    <>
      <div className={styles.badge}>
        <MemberBadge member={profile} />
      </div>
      <div className={styles.frames}>
        <GhostFrames count={FAVORITE_PLACES} />
      </div>
      <FoamPanel>
        <div className={styles.words}>
          <h2 className={styles.title}>{texts.profile.emptyTitle}</h2>
          <p>{texts.profile.emptyText}</p>
        </div>
        <ButtonLink to={PATHS.scan}>
          <ScanBarcode aria-hidden="true" />
          {texts.profile.scan}
        </ButtonLink>
        <SentBeers />
      </FoamPanel>
    </>
  )
}
