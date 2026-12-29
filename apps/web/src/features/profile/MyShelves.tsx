import { Bookmark } from 'lucide-react'
import { BeerPicture } from '@/features/beers/BeerPicture'
import { useWishes } from '@/features/collection/useWishes'
import { onShelf, type CollectedExtra } from '@/features/extras/collectedExtra'
import { useExtras } from '@/features/extras/useExtras'
import { useTexts } from '@/shared/i18n/useTexts'
import { PATHS } from '@/shared/paths'
import styles from './MyShelves.module.css'
import { ShelfCard } from './ShelfCard'

const SHOWN_CANS = 3

function MyCans({ extras }: { readonly extras: readonly CollectedExtra[] }) {
  const texts = useTexts()
  return (
    <ShelfCard
      to={PATHS.extras}
      title={texts.extras.title}
      count={extras.length}
      picture={extras.slice(0, SHOWN_CANS).map((owned) => (
        <span key={owned.extra.id} className={styles.can}>
          <BeerPicture beer={onShelf(owned)} format={owned.extra.format} />
        </span>
      ))}
    />
  )
}

export function MyShelves() {
  const { wishes: texts } = useTexts()
  const { data: extras = [] } = useExtras()
  const { data: wishes = [] } = useWishes()
  if (extras.length + wishes.length === 0) return null
  return (
    <div className={styles.shelves}>
      {extras.length > 0 && <MyCans extras={extras} />}
      {wishes.length > 0 && (
        <ShelfCard
          to={PATHS.wishes}
          title={texts.card}
          count={wishes.length}
          picture={<Bookmark className={styles.wish} />}
        />
      )}
    </div>
  )
}
