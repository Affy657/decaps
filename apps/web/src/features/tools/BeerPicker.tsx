import { Pencil } from 'lucide-react'
import { useState } from 'react'
import { Button } from '@/shared/components/Button/Button'
import { SearchField } from '@/shared/components/SearchField/SearchField'
import { usePageTexts } from '@/shared/i18n/pageTexts'
import { useTexts } from '@/shared/i18n/useTexts'
import { searchList } from '@/shared/searchList'
import { useFoldedList } from '@/shared/useFoldedList'
import styles from './BeerPicker.module.css'
import { BeerWords } from './BeerWords'
import { EMPTY_DRAFT, writtenChoice, type BeerChoice, type DrinkDraft } from './drink'
import { useChoiceTexts } from './useChoiceTexts'
import type { BeerChoices } from './useBeerChoices'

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
  const [search, setSearch] = useState('')
  const { isLong, found } = searchList([...choices.values()], nameOf, search)
  const { shown, hiddenCount, listRef, unfold } = useFoldedList(found, FOLDED_CHOICES)
  return (
    <div className={styles.picker}>
      {isLong && <SearchField label={collection.search} value={search} onChange={setSearch} />}
      <Button variant="ghost" fullWidth onClick={() => onPick(EMPTY_DRAFT)}>
        <Pencil className={styles.icon} aria-hidden="true" />
        {calculators.otherBeer}
      </Button>
      {found.length === 0 && <p role="status">{collection.noMatchTitle}</p>}
      <ul ref={listRef} className={styles.choices}>
        {shown.map((choice) => (
          <li key={choice.key}>
            <button
              type="button"
              className={styles.choice}
              aria-label={sentenceOf(choice)}
              onClick={() => onPick(writtenChoice(choice, calculators.typedNumber))}
            >
              <BeerWords choice={choice} name={choice.beer.name}>
                {factsOf(choice)}
              </BeerWords>
            </button>
          </li>
        ))}
      </ul>
      {hiddenCount > 0 && (
        <Button variant="ghost" fullWidth onClick={unfold}>
          {common.more(hiddenCount)}
        </Button>
      )}
    </div>
  )
}
