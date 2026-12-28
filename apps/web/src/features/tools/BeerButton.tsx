import styles from './BeerButton.module.css'
import { BeerWords } from './BeerWords'
import type { BeerChoice } from './drink'

type BeerButtonProps = {
  readonly choice?: BeerChoice
  readonly name: string
  readonly facts: string
  readonly sentence: string
  readonly onPick: () => void
}

export function BeerButton({ choice, name, facts, sentence, onPick }: BeerButtonProps) {
  return (
    <button type="button" className={styles.beer} aria-label={sentence} onClick={onPick}>
      <BeerWords choice={choice} name={name}>
        {facts}
      </BeerWords>
    </button>
  )
}
