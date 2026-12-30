import { BreweryTile } from '@/features/breweries/BreweryTile'
import type { FoundBrewery } from '@/features/breweries/foundBreweries'
import { useTexts } from '@/shared/i18n/useTexts'
import styles from './ShelvedBreweries.module.css'

const MOST_SHOWN = 8

type ShelvedBreweriesProps = { readonly breweries: readonly FoundBrewery[] }

export function ShelvedBreweries({ breweries }: ShelvedBreweriesProps) {
  const texts = useTexts()
  return (
    <ul className={styles.breweries} aria-label={texts.breweries.title}>
      {breweries.slice(0, MOST_SHOWN).map((brewery) => (
        <li key={brewery.id}>
          <BreweryTile brewery={brewery} />
        </li>
      ))}
    </ul>
  )
}
