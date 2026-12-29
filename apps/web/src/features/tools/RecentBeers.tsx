import { Trash2 } from 'lucide-react'
import { useId } from 'react'
import { IconButton } from '@/shared/components/IconButton/IconButton'
import type { Drink } from '@/shared/domain/alcohol'
import { usePageTexts } from '@/shared/i18n/pageTexts'
import { keyOf } from '@/shared/recentBeers'
import { BeerButton } from './BeerButton'
import styles from './BeerPicker.module.css'
import type { BeerChoice } from './drink'
import { useChoiceTexts } from './useChoiceTexts'

type RecentBeersProps = {
  readonly beers: readonly (BeerChoice | Drink)[]
  readonly onPick: (beer: BeerChoice | Drink) => void
  readonly onErase: () => void
}

export function RecentBeers({ beers, onPick, onErase }: RecentBeersProps) {
  const { calculators } = usePageTexts()
  const { factsOf, sentenceOf, typedName, typedFactsOf, typedSentenceOf } = useChoiceTexts()
  const headingId = useId()
  return (
    <section aria-labelledby={headingId}>
      <div className={styles.header}>
        <h3 id={headingId} className={styles.heading}>
          {calculators.recent}
        </h3>
        <IconButton icon={Trash2} ariaLabel={calculators.eraseRecent} onClick={onErase} />
      </div>
      <ul className={styles.choices}>
        {beers.map((beer) =>
          'key' in beer ? (
            <li key={beer.key}>
              <BeerButton
                choice={beer}
                name={beer.beer.name}
                facts={factsOf(beer)}
                sentence={sentenceOf(beer)}
                onPick={() => onPick(beer)}
              />
            </li>
          ) : (
            <li key={keyOf(beer)}>
              <BeerButton
                name={typedName}
                facts={typedFactsOf(beer)}
                sentence={typedSentenceOf(beer)}
                onPick={() => onPick(beer)}
              />
            </li>
          ),
        )}
      </ul>
    </section>
  )
}
