import { Trash2 } from 'lucide-react'
import { BeerFrame } from '@/features/beers/BeerFrame'
import { Button } from '@/shared/components/Button/Button'
import { IconButton } from '@/shared/components/IconButton/IconButton'
import { Sheet } from '@/shared/components/Sheet/Sheet'
import { FORMAT_KINDS, volumeOf, type BeerFormat } from '@/shared/domain/format'
import { useTexts } from '@/shared/i18n/useTexts'
import type { CollectedBeer } from './collectedBeer'
import styles from './RemovalSheet.module.css'

type RemovalSheetProps = {
  readonly beer: CollectedBeer
  readonly open: boolean
  readonly onClose: () => void
  readonly onRemoveFormat: (format: BeerFormat) => void
  readonly onRemoveBeer: () => void
}

type FormatChoicesProps = Pick<RemovalSheetProps, 'beer' | 'onRemoveFormat'>

function FormatChoices({ beer, onRemoveFormat }: FormatChoicesProps) {
  const texts = useTexts()
  return (
    <>
      <p>{texts.removal.beerAndFormats(beer.name, beer.formats.length)}</p>
      <ul className={styles.formats}>
        {beer.formats.map(({ format, addedAt }) => {
          const kind = texts.beer.formatKinds[FORMAT_KINDS[format]]
          const name = `${kind} ${texts.beer.volume(volumeOf(format))}`
          return (
            <li key={format} className={styles.format}>
              <BeerFrame name={beer.name} color={beer.color} format={format} />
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

export function RemovalSheet({
  beer,
  open,
  onClose,
  onRemoveFormat,
  onRemoveBeer,
}: RemovalSheetProps) {
  const texts = useTexts()
  const hasSeveral = beer.formats.length > 1
  return (
    <Sheet
      open={open}
      title={hasSeveral ? texts.removal.whatToRemove : texts.removal.removeThis(beer.name)}
      closeLabel={texts.common.close}
      onClose={onClose}
      footer={
        <div className={styles.actions}>
          <Button variant="danger" fullWidth onClick={onRemoveBeer}>
            {hasSeveral ? texts.removal.removeWholeBeer : texts.removal.removeBeer}
          </Button>
          {!hasSeveral && (
            <Button variant="secondary" fullWidth onClick={onClose}>
              {texts.removal.keepBeer}
            </Button>
          )}
        </div>
      }
    >
      {hasSeveral ? (
        <FormatChoices beer={beer} onRemoveFormat={onRemoveFormat} />
      ) : (
        <p>{texts.removal.warning}</p>
      )}
    </Sheet>
  )
}
