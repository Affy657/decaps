import { clsx } from 'clsx'
import { ChevronRight, MapPin } from 'lucide-react'
import { memo } from 'react'
import { Link } from 'react-router'
import { BeerFrame } from '@/features/beers/BeerFrame'
import type { FoundBrewery } from '@/features/breweries/foundBreweries'
import { IconLabel } from '@/features/breweries/IconLabel'
import { favoriteFormatOf } from '@/features/collection/collectedBeer'
import { Button } from '@/shared/components/Button/Button'
import { Card } from '@/shared/components/Card/Card'
import { CrimpedFrame } from '@/shared/components/CrimpedFrame/CrimpedFrame'
import { useTexts } from '@/shared/i18n/useTexts'
import { breweryPath } from '@/shared/paths'
import { useFoldedList } from '@/shared/useFoldedList'
import textStyles from '@/styles/text.module.css'
import styles from './BreweryRows.module.css'

const SHOWN_BEERS = 2
const FOLDED_BREWERIES = 8
const UNKNOWN = '?'

function BreweryRow({ brewery }: { readonly brewery: FoundBrewery }) {
  const { collection, map } = useTexts()
  const { id, name, city, mine } = brewery
  const state = mine.length > 0 ? collection.beers(mine.length) : map.toFind
  return (
    <Card as="li">
      <Link
        className={styles.brewery}
        to={breweryPath(id)}
        aria-label={[name, city, state].filter((part) => part !== null).join(', ')}
      >
        <span className={styles.beers} aria-hidden="true">
          {mine.slice(0, SHOWN_BEERS).map((beer) => (
            <BeerFrame key={beer.id} beer={beer} format={favoriteFormatOf(beer)} />
          ))}
          {mine.length === 0 && (
            <CrimpedFrame shape="portrait" look="strongGhost">
              <span className={styles.unknown}>{UNKNOWN}</span>
            </CrimpedFrame>
          )}
        </span>
        <span className={styles.words}>
          <strong className={clsx(textStyles.clamped, styles.name)}>{name}</strong>
          {city !== null && (
            <span className={styles.city}>
              <IconLabel icon={MapPin}>{city}</IconLabel>
            </span>
          )}
        </span>
        <ChevronRight aria-hidden="true" />
      </Link>
    </Card>
  )
}

type BreweryRowsProps = { readonly breweries: readonly FoundBrewery[] }

export const BreweryRows = memo(function BreweryRows({ breweries }: BreweryRowsProps) {
  const { common } = useTexts()
  const { shown, hiddenCount, listRef, unfold } = useFoldedList(breweries, FOLDED_BREWERIES)
  return (
    <>
      <ul ref={listRef} className={styles.breweries}>
        {shown.map((brewery) => (
          <BreweryRow key={brewery.id} brewery={brewery} />
        ))}
      </ul>
      {hiddenCount > 0 && (
        <Button variant="ghost" onClick={unfold}>
          {common.more(hiddenCount)}
        </Button>
      )}
    </>
  )
})
