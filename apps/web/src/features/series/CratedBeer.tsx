import { clsx } from 'clsx'
import { cutOutOf, type PicturedBeer } from '@/features/beers/beerPhotos'
import { FormatOutline } from '@/features/beers/FormatOutline'
import type { BeerFormat } from '@/shared/domain/format'
import { useBrokenPhoto } from '@/shared/useBrokenPhoto'
import styles from './CratedBeer.module.css'

type OneFormat = { readonly format: BeerFormat | null }

type FoundBeer = Pick<PicturedBeer, 'name' | 'catalogPhoto' | 'catalogPhotos'> & {
  readonly formats: readonly [OneFormat, ...OneFormat[]]
}

type CratedBeerProps = {
  readonly beer: OneFormat
  readonly owned: FoundBeer | undefined
}

function StandingBeer({ owned }: { readonly owned: FoundBeer }) {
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

export function CratedBeer({ beer, owned }: CratedBeerProps) {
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
