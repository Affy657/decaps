import { BeerPicture } from '@/features/beers/BeerPicture'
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
  const { extras = [] } = useExtras()
  if (extras.length === 0) return null
  return (
    <div className={styles.shelves}>
      <MyCans extras={extras} />
    </div>
  )
}
