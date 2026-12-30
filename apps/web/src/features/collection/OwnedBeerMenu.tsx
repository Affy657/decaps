import { Pencil, StarOff, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { useNavigate } from 'react-router'
import { Button } from '@/shared/components/Button/Button'
import { ButtonLink } from '@/shared/components/Button/ButtonLink'
import type { BeerFormat } from '@/shared/domain/format'
import { useTexts } from '@/shared/i18n/useTexts'
import { beerChangePath, PATHS } from '@/shared/paths'
import { ActionsMenu } from './ActionsMenu'
import styles from './ActionsMenu.module.css'
import type { CollectedBeer } from './collectedBeer'
import { RemovalActions, RemovalQuestion } from './RemovalQuestion'
import { ShareBeer } from './ShareBeer'
import { useCollectionBehind } from './shownCollection'
import { useRemoval, useRemovalOnLeave } from './useRemoval'

type OwnedBeerMenuProps = {
  readonly beer: CollectedBeer
  readonly isShareable: boolean
  readonly onRemoveRating: (() => void) | undefined
}

export function OwnedBeerMenu({ beer, isShareable, onRemoveRating }: OwnedBeerMenuProps) {
  const { beerPage, removal, suggestChange } = useTexts()
  const navigate = useNavigate()
  const remove = useRemoval()
  const removeOnLeave = useRemovalOnLeave(beer)
  const search = useCollectionBehind()
  const [isOpen, setIsOpen] = useState(false)
  const [isRemoving, setIsRemoving] = useState(false)
  const hasSeveral = beer.formats.length > 1
  const close = () => setIsOpen(false)
  const open = () => {
    setIsRemoving(false)
    setIsOpen(true)
  }
  const removeFormat = (format: BeerFormat) => {
    close()
    remove(beer, format)
  }
  const removeRating = () => {
    close()
    onRemoveRating?.()
  }
  const removeBeer = () => {
    removeOnLeave()
    void navigate({ pathname: PATHS.collection, search }, { replace: true })
  }

  if (isRemoving) {
    return (
      <ActionsMenu
        open={isOpen}
        title={hasSeveral ? removal.whatToRemove : removal.removeThis(beer.name)}
        footer={
          <RemovalActions hasSeveral={hasSeveral} onRemoveBeer={removeBeer} onKeepBeer={close} />
        }
        onOpen={open}
        onClose={close}
      >
        <RemovalQuestion beer={beer} onRemoveFormat={removeFormat} />
      </ActionsMenu>
    )
  }
  return (
    <ActionsMenu open={isOpen} title={beer.name} onOpen={open} onClose={close}>
      <div className={styles.actions}>
        {isShareable && <ShareBeer beer={beer} />}
        <ButtonLink variant="secondary" to={beerChangePath(beer.id)}>
          <Pencil className={styles.icon} aria-hidden="true" />
          {suggestChange.title}
        </ButtonLink>
        {onRemoveRating !== undefined && (
          <Button variant="secondary" fullWidth onClick={removeRating}>
            <StarOff className={styles.icon} aria-hidden="true" />
            {beerPage.removeRating}
          </Button>
        )}
        <Button variant="danger" fullWidth onClick={() => setIsRemoving(true)}>
          <Trash2 className={styles.icon} aria-hidden="true" />
          {hasSeveral ? removal.open : removal.removeBeer}
        </Button>
      </div>
    </ActionsMenu>
  )
}
