import { Pencil } from 'lucide-react'
import { useId, useState } from 'react'
import { Button } from '@/shared/components/Button/Button'
import { ResultCount } from '@/shared/ResultCount'
import { SearchField } from '@/shared/components/SearchField/SearchField'
import type { Drink } from '@/shared/domain/alcohol'
import { vibrate } from '@/shared/feedback/vibrations'
import { usePageTexts } from '@/shared/i18n/pageTexts'
import { useTexts } from '@/shared/i18n/useTexts'
import { forgetRecentBeers, readRecentBeers, rememberBeer } from '@/shared/recentBeers'
import { searchList } from '@/shared/searchList'
import { useFoldedList } from '@/shared/useFoldedList'
import { BeerButton } from './BeerButton'
import styles from './BeerPicker.module.css'
import { EMPTY_DRAFT, writtenChoice, writtenDrink, type BeerChoice, type DrinkDraft } from './drink'
import { RecentBeers } from './RecentBeers'
import { recentIn } from './recentChoices'
import type { BeerChoices } from './useBeerChoices'
import { useChoiceTexts } from './useChoiceTexts'

const FOLDED_CHOICES = 20

const nameOf = ({ beer }: BeerChoice) => beer.name

type BeerPickerProps = {
  readonly choices: BeerChoices
  readonly onPick: (draft: DrinkDraft) => void
}

export function BeerPicker({ choices, onPick }: BeerPickerProps) {
  const { collection, common } = useTexts()
  const { calculators } = usePageTexts()
  const { factsOf, sentenceOf } = useChoiceTexts()
  const headingId = useId()
  const [search, setSearch] = useState('')
  const [recentBeers, setRecentBeers] = useState(readRecentBeers)
  const { isLong, found } = searchList([...choices.values()], nameOf, search)
  const { shown, hiddenCount, listRef, unfold } = useFoldedList(found, FOLDED_CHOICES)
  const recent = search === '' ? recentIn(recentBeers, choices) : []

  const pick = (beer: BeerChoice | Drink) => {
    const isOwned = 'key' in beer
    rememberBeer(isOwned ? beer.key : beer)
    const write = calculators.typedNumber
    onPick(isOwned ? writtenChoice(beer, write) : writtenDrink(beer, write))
  }
  const eraseRecent = () => {
    vibrate('removed')
    forgetRecentBeers()
    setRecentBeers([])
  }

  return (
    <div className={styles.picker}>
      {isLong && (
        <SearchField
          label={collection.search}
          value={search}
          names={[...choices.values()].map(nameOf)}
          onChange={setSearch}
        />
      )}
      <ResultCount count={search === '' ? null : found.length} nothing={collection.noMatchTitle} />
      <Button variant="ghost" fullWidth onClick={() => onPick(EMPTY_DRAFT)}>
        <Pencil className={styles.icon} aria-hidden="true" />
        {calculators.otherBeer}
      </Button>
      {recent.length > 0 && <RecentBeers beers={recent} onPick={pick} onErase={eraseRecent} />}
      {search !== '' && found.length === 0 && <p>{collection.noMatchTitle}</p>}
      {found.length > 0 && (
        <section aria-labelledby={headingId}>
          <h3 id={headingId} className={styles.heading} hidden={recent.length === 0}>
            {calculators.collection}
          </h3>
          <ul ref={listRef} className={styles.choices}>
            {shown.map((choice) => (
              <li key={choice.key}>
                <BeerButton
                  choice={choice}
                  name={choice.beer.name}
                  facts={factsOf(choice)}
                  sentence={sentenceOf(choice)}
                  onPick={() => pick(choice)}
                />
              </li>
            ))}
          </ul>
        </section>
      )}
      {hiddenCount > 0 && (
        <Button variant="ghost" fullWidth onClick={unfold}>
          {common.more(hiddenCount)}
        </Button>
      )}
    </div>
  )
}
