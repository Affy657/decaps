import { clsx } from 'clsx'
import { cutOutOf } from '@/features/beers/beerPhotos'
import { FormatOutline } from '@/features/beers/FormatOutline'
import { useBrokenPhoto } from '@/shared/useBrokenPhoto'
import styles from './CratedBeer.module.css'
import type { Place } from './filledSeries'

function StandingBeer({ owned }: { readonly owned: NonNullable<Place['owned']> }) {
  const [{ format }] = owned.formats
  const photo = owned.formats
    .map((collected) => cutOutOf(owned, collected.format, 'small'))
    .find((cutOut) => cutOut !== undefined)
  const { isBroken, watch } = useBrokenPhoto(photo)
  return photo === undefined || isBroken ? (
    <FormatOutline format={format} isFilled />
  ) : (
    <img ref={watch} className={styles.photo} src={photo} alt="" loading="lazy" />
  )
}

export function CratedBeer({ beer, owned }: Place) {
  return (
    <span className={clsx(styles.place, owned !== undefined && styles.owned)}>
      <span className={styles.beer}>
        {owned === undefined ? (
          <FormatOutline format={beer.format} />
        ) : (
          <StandingBeer owned={owned} />
        )}
      </span>
    </span>
  )
}
