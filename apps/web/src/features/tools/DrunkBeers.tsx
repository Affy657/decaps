import { X } from 'lucide-react'
import { IconButton } from '@/shared/components/IconButton/IconButton'
import type { DrunkBeer } from '@/shared/drinkLog'
import { usePageTexts } from '@/shared/i18n/pageTexts'
import { useTexts } from '@/shared/i18n/useTexts'
import styles from './DrunkBeers.module.css'

type DrunkBeersProps = {
  readonly drinks: readonly DrunkBeer[]
  readonly now: number
  readonly onRemove: (drink: DrunkBeer) => void
}

export function DrunkBeers({ drinks, now, onRemove }: DrunkBeersProps) {
  const { activity, beer } = useTexts()
  const { bloodAlcohol } = usePageTexts()
  const factsOf = ({ drunkAt, centiliters, alcoholByVolume }: DrunkBeer) => {
    const moment = new Date(drunkAt)
    const time = bloodAlcohol.drunkAt(activity.day(moment, new Date(now)), moment)
    return bloodAlcohol.facts(time, beer.volume(centiliters), beer.alcohol(alcoholByVolume))
  }
  return (
    <ul className={styles.drinks}>
      {drinks.map((drink, place) => {
        const name = drink.name ?? bloodAlcohol.unnamed
        return (
          <li key={`${drink.drunkAt} ${drinks.length - place}`} className={styles.drink}>
            <span className={styles.words}>
              <strong>{name}</strong>
              <span className={styles.facts}>{factsOf(drink)}</span>
            </span>
            <IconButton
              icon={X}
              ariaLabel={bloodAlcohol.remove(name)}
              variant="danger"
              onClick={() => onRemove(drink)}
            />
          </li>
        )
      })}
    </ul>
  )
}
