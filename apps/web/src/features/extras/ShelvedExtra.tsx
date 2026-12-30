import { beerLabel } from '@/features/collection/beerLabel'
import type { CollectedBeer } from '@/features/collection/collectedBeer'
import type { CollectionLayout } from '@/features/collection/collectionView'
import { useTexts } from '@/shared/i18n/useTexts'
import { FramedExtra } from './FramedExtra'
import styles from './ShelvedExtra.module.css'

type ShelvedExtraProps = {
  readonly shelved: CollectedBeer
  readonly layout: CollectionLayout
  readonly onOpen: () => void
}

export function ShelvedExtra({ shelved, layout, onOpen }: ShelvedExtraProps) {
  const texts = useTexts()
  return (
    <button
      type="button"
      className={styles[layout]}
      aria-label={beerLabel(shelved, texts)}
      aria-haspopup="dialog"
      onClick={onOpen}
    >
      <FramedExtra shelved={shelved} layout={layout} />
    </button>
  )
}
