import { useState } from 'react'
import { ActionsMenu } from '@/features/collection/ActionsMenu'
import styles from '@/features/collection/ActionsMenu.module.css'
import { Button } from '@/shared/components/Button/Button'
import { ButtonLink } from '@/shared/components/Button/ButtonLink'
import type { BeerFormat } from '@/shared/domain/format'
import { useTexts } from '@/shared/i18n/useTexts'
import { beerPath } from '@/shared/paths'
import { isOwned, type BeerAnswer } from './beerAnswer'

export type Correction = 'wrongBeer' | 'wrongFormat'

type ScannedBeerMenuProps = {
  readonly beer: { readonly id: string; readonly name: string }
  readonly answer: BeerAnswer
  readonly format: BeerFormat | null
  readonly isNeverSeen: boolean
  readonly onCorrect: (correction: Correction) => void
}

const isWrittenByMember = (answer: BeerAnswer, isNeverSeen: boolean) =>
  isNeverSeen && !(answer.outcome === 'newBeer' && answer.discovered)

export function ScannedBeerMenu({
  beer,
  answer,
  format,
  isNeverSeen,
  onCorrect,
}: ScannedBeerMenuProps) {
  const { newBeer, rightFormat, wrongBeer } = useTexts()
  const [isOpen, setIsOpen] = useState(false)
  const isAdded = isOwned(answer)
  const canCorrect = format !== null && !isWrittenByMember(answer, isNeverSeen)
  if (!canCorrect && isAdded) return null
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
        {!isAdded && (
          <ButtonLink variant="secondary" to={beerPath(beer.id)}>
            {newBeer.seeBeer}
          </ButtonLink>
        )}
        {canCorrect && (
          <Button variant="secondary" fullWidth onClick={leaveFor('wrongBeer')}>
            {wrongBeer.title}
          </Button>
        )}
        {canCorrect && isAdded && answer.isFormatPicked && (
          <Button variant="secondary" fullWidth onClick={leaveFor('wrongFormat')}>
            {rightFormat.open}
          </Button>
        )}
      </div>
    </ActionsMenu>
  )
}
