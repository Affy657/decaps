import { Button } from '@/shared/components/Button/Button'
import { Card } from '@/shared/components/Card/Card'
import { ProgressBar } from '@/shared/components/ProgressBar/ProgressBar'
import { countryName } from '@/shared/i18n/countryName'
import { usePageTexts } from '@/shared/i18n/pageTexts'
import { useTexts } from '@/shared/i18n/useTexts'
import { useFoldedList } from '@/shared/useFoldedList'
import styles from './CountryRows.module.css'
import type { FoundCountry } from './placedBreweries'

const FOLDED_COUNTRIES = 6

type CountryRowsProps = {
  readonly countries: readonly FoundCountry[]
  readonly onChoose: (country: string) => void
}

export function CountryRows({ countries, onChoose }: CountryRowsProps) {
  const texts = useTexts()
  const { map } = usePageTexts()
  const { shown, hiddenCount, listRef, unfold } = useFoldedList(countries, FOLDED_COUNTRIES)
  return (
    <>
      <Card>
        <ul ref={listRef} className={styles.countries}>
          {shown.map(({ country, breweries, found }) => {
            const name = countryName(country, texts)
            const count = map.outOf(found, breweries.length)
            return (
              <li key={country}>
                <button
                  type="button"
                  className={styles.country}
                  aria-label={map.group(name, count)}
                  onClick={() => onChoose(country)}
                >
                  <span className={styles.name}>{name}</span>
                  <span className={styles.bar} aria-hidden="true">
                    <ProgressBar ratio={found / breweries.length} ariaLabel={name} />
                  </span>
                  <span className={styles.count}>{count}</span>
                </button>
              </li>
            )
          })}
        </ul>
      </Card>
      {hiddenCount > 0 && (
        <Button variant="ghost" onClick={unfold}>
          {texts.common.more(hiddenCount)}
        </Button>
      )}
    </>
  )
}
