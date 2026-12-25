import { Trash2 } from 'lucide-react'
import { BeerFrame } from '@/features/beers/BeerFrame'
import { Button } from '@/shared/components/Button/Button'
import { IconButton } from '@/shared/components/IconButton/IconButton'
import type { BeerFormat } from '@/shared/domain/format'
import { focusOnMount } from '@/shared/focusOnMount'
import { useTexts } from '@/shared/i18n/useTexts'
import type { CollectedBeer } from './collectedBeer'
import { formatName } from './formatName'
import styles from './RemovalQuestion.module.css'

type RemovalQuestionProps = {
  readonly beer: CollectedBeer
  readonly onRemoveFormat: (format: BeerFormat) => void
}

export function RemovalQuestion({ beer, onRemoveFormat }: RemovalQuestionProps) {
  const texts = useTexts()
  if (beer.formats.length === 1) {
    return (
      <p ref={focusOnMount} tabIndex={-1}>
        {texts.removal.warning}
      </p>
    )
  }
  return (
    <>
      <p ref={focusOnMount} tabIndex={-1}>
        {texts.removal.beerAndFormats(beer.name, beer.formats.length)}
      </p>
      <ul className={styles.formats}>
        {beer.formats.map(({ format, addedAt }) => {
          const name = formatName(format, texts)
          return (
            <li key={format} className={styles.format}>
              <BeerFrame beer={beer} format={format} />
              <p className={styles.words}>
                <strong className={styles.name}>{name}</strong>
                {texts.removal.scannedOn(new Date(addedAt))}
              </p>
              <IconButton
                icon={Trash2}
                variant="danger"
                ariaLabel={texts.removal.removeFormat(name)}
                onClick={() => onRemoveFormat(format)}
              />
            </li>
          )
        })}
      </ul>
    </>
  )
}

type RemovalActionsProps = {
  readonly hasSeveral: boolean
  readonly onRemoveBeer: () => void
  readonly onKeepBeer: () => void
}

export function RemovalActions({ hasSeveral, onRemoveBeer, onKeepBeer }: RemovalActionsProps) {
  const { removal } = useTexts()
  return (
    <div className={styles.actions}>
      <Button variant="danger" fullWidth onClick={onRemoveBeer}>
        {hasSeveral ? removal.removeWholeBeer : removal.removeBeer}
      </Button>
      {!hasSeveral && (
        <Button variant="secondary" fullWidth onClick={onKeepBeer}>
          {removal.keepBeer}
        </Button>
      )}
    </div>
  )
}
