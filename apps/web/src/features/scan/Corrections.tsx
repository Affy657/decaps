import { useState } from 'react'
import { BeerMenu } from '@/features/collection/BeerMenu'
import styles from '@/features/collection/BeerMenu.module.css'
import { Button } from '@/shared/components/Button/Button'
import { useTexts } from '@/shared/i18n/useTexts'

type CorrectionsProps = {
  readonly beerName: string
  readonly onDispute: () => void
  readonly onChangeFormat?: (() => void) | undefined
}

export function Corrections({ beerName, onDispute, onChangeFormat }: CorrectionsProps) {
  const { rightFormat, wrongBeer } = useTexts()
  const [isOpen, setIsOpen] = useState(false)
  const leaveFor = (correct: () => void) => () => {
    setIsOpen(false)
    correct()
  }
  return (
    <BeerMenu
      open={isOpen}
      title={beerName}
      onOpen={() => setIsOpen(true)}
      onClose={() => setIsOpen(false)}
    >
      <div className={styles.actions}>
        <Button variant="secondary" fullWidth onClick={leaveFor(onDispute)}>
          {wrongBeer.title}
        </Button>
        {onChangeFormat !== undefined && (
          <Button variant="secondary" fullWidth onClick={leaveFor(onChangeFormat)}>
            {rightFormat.open}
          </Button>
        )}
      </div>
    </BeerMenu>
  )
}
