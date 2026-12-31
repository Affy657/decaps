import { clsx } from 'clsx'
import { Link } from 'react-router'
import { BeerFrame, type BeerFrameProps } from '@/features/beers/BeerFrame'
import { formatInSentence } from '@/features/collection/formatName'
import { FORMAT_KINDS, volumeOf, type BeerFormat } from '@/shared/domain/format'
import { useTexts } from '@/shared/i18n/useTexts'
import { beerPath } from '@/shared/paths'
import textStyles from '@/styles/text.module.css'
import styles from './FavoriteBeer.module.css'

type FavoriteBeerProps = BeerFrameProps & {
  readonly beer: { readonly id: string }
  readonly format: BeerFormat
}

export function FavoriteBeer({ beer, format }: FavoriteBeerProps) {
  const texts = useTexts()
  return (
    <li className={styles.place}>
      <Link
        className={styles.beer}
        to={beerPath(beer.id)}
        aria-label={`${beer.name}, ${formatInSentence(format, texts)}`}
      >
        <BeerFrame beer={beer} format={format} />
        <span className={styles.words}>
          <span className={clsx(textStyles.clamped, styles.name)}>{beer.name}</span>
          <span className={styles.format}>
            {texts.beer.formatKinds[FORMAT_KINDS[format]]}{' '}
            <span className={styles.volume}>{texts.beer.volume(volumeOf(format))}</span>
          </span>
        </span>
      </Link>
    </li>
  )
}
