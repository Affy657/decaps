import { ScanBarcode } from 'lucide-react'
import { GhostFrames } from '@/features/beers/FrameGrid'
import { ButtonLink } from '@/shared/components/Button/ButtonLink'
import { FoamPanel } from '@/shared/components/Foam/FoamPanel'
import { useTexts } from '@/shared/i18n/useTexts'
import { PATHS } from '@/shared/paths'
import styles from './EmptyProfile.module.css'
import { FAVORITE_PLACES } from './favoriteChoice'
import { MemberSince } from './MemberSince'
import { MyWishes } from './MyWishes'
import { SentBeers } from './SentBeers'

export function EmptyProfile({ memberSince }: { readonly memberSince: string }) {
  const texts = useTexts()
  return (
    <>
      <div className={styles.frames}>
        <GhostFrames count={FAVORITE_PLACES} />
      </div>
      <FoamPanel>
        <div className={styles.words}>
          <h2 className={styles.title}>{texts.profile.emptyTitle}</h2>
        </div>
        <ButtonLink to={PATHS.scan}>
          <ScanBarcode aria-hidden="true" />
          {texts.profile.scan}
        </ButtonLink>
        <MyWishes />
        <SentBeers />
        <MemberSince date={memberSince} />
      </FoamPanel>
    </>
  )
}
