import { useState } from 'react'
import { ActionsMenu } from '@/features/collection/ActionsMenu'
import styles from '@/features/collection/ActionsMenu.module.css'
import { hasGainedLevel } from '@/features/collection/progress'
import { Button } from '@/shared/components/Button/Button'
import { ButtonLink } from '@/shared/components/Button/ButtonLink'
import { useTexts } from '@/shared/i18n/useTexts'
import { beerPath } from '@/shared/paths'
import { isOwned, type BeerAnswer } from './beerAnswer'

type Correction = 'wrongBeer' | 'wrongFormat'

type ScannedBeerMenuProps = {
  readonly beer: { readonly id: string; readonly name: string }
  readonly answer: BeerAnswer
  readonly isNeverSeen: boolean
  readonly onCorrect: (correction: Correction) => void
}

const isWrittenByMember = (answer: BeerAnswer, isNeverSeen: boolean) =>
  isNeverSeen && !(answer.outcome === 'newBeer' && answer.discovered)

const leadsToBeer = (answer: BeerAnswer) =>
  answer.outcome === 'alreadyOwned' ||
  (isOwned(answer) && !hasGainedLevel(answer.progress, answer.earnedExperience))

export function ScannedBeerMenu({ beer, answer, isNeverSeen, onCorrect }: ScannedBeerMenuProps) {
  const { newBeer, rightFormat, wrongBeer } = useTexts()
  const [isOpen, setIsOpen] = useState(false)
  const isAdded = isOwned(answer)
  const canCorrect = isAdded && !isWrittenByMember(answer, isNeverSeen)
  const showsBeer = !leadsToBeer(answer)
  if (!canCorrect && !showsBeer) return null
  const leaveFor = (correction: Correction) => () => {
    setIsOpen(false)
    onCorrect(correction)
  }
  return (
    <ActionsMenu
      open={isOpen}
      title={beer.name}
      onOpen={() => setIsOpen(true)}
      onClose={() => setIsOpen(false)}
    >
      <div className={styles.actions}>
        {showsBeer && (
          <ButtonLink variant="secondary" to={beerPath(beer.id)} replace={isAdded}>
            {newBeer.seeBeer}
          </ButtonLink>
        )}
        {canCorrect && (
          <Button variant="secondary" fullWidth onClick={leaveFor('wrongBeer')}>
            {wrongBeer.title}
          </Button>
        )}
        {canCorrect && answer.isFormatPicked && (
          <Button variant="secondary" fullWidth onClick={leaveFor('wrongFormat')}>
            {rightFormat.open}
          </Button>
        )}
      </div>
    </ActionsMenu>
  )
}
