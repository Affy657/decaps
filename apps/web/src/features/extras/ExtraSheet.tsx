import { Trash2 } from 'lucide-react'
import { useState } from 'react'
import { BeerFrame } from '@/features/beers/BeerFrame'
import { problemText } from '@/shared/api/problem'
import { Button } from '@/shared/components/Button/Button'
import { Sheet } from '@/shared/components/Sheet/Sheet'
import { vibrate } from '@/shared/feedback/vibrations'
import { focusOnMount } from '@/shared/focusOnMount'
import { useTexts } from '@/shared/i18n/useTexts'
import { factsOfExtra, onShelf, type CollectedExtra } from './collectedExtra'
import styles from './ExtraSheet.module.css'
import { KeptOpinion } from './KeptOpinion'
import { useRemoveExtra } from './useExtras'

type ExtraProps = { readonly owned: CollectedExtra }

function Facts({ owned }: ExtraProps) {
  const texts = useTexts()
  const { extra, addedAt } = owned
  return (
    <div className={styles.facts}>
      <div className={styles.picture}>
        <BeerFrame beer={onShelf(owned)} format={extra.format} />
      </div>
      <div>
        <p className={styles.kind}>{factsOfExtra(extra, texts)}</p>
        <p>{texts.extras.addedOn(new Date(addedAt))}</p>
      </div>
    </div>
  )
}

type ExtraSheetProps = {
  readonly owned: CollectedExtra
  readonly open: boolean
  readonly onClose: () => void
}

export function ExtraSheet({ owned, open, onClose }: ExtraSheetProps) {
  const texts = useTexts()
  const { common, extras } = texts
  const remove = useRemoveExtra()
  const [isRemoving, setIsRemoving] = useState(false)
  const { id, name } = owned.extra
  const problem = problemText(remove.error, texts)
  const send = () => {
    vibrate('removed')
    remove.mutate(id, { onSuccess: onClose })
  }

  if (isRemoving) {
    return (
      <Sheet
        open={open}
        title={extras.removeThis(name)}
        closeLabel={common.close}
        onClose={onClose}
        footer={
          <div className={styles.actions}>
            <Button variant="danger" fullWidth loading={remove.isPending} onClick={send}>
              {extras.remove}
            </Button>
            <Button variant="secondary" fullWidth onClick={() => setIsRemoving(false)}>
              {extras.keep}
            </Button>
          </div>
        }
      >
        <p ref={focusOnMount} tabIndex={-1}>
          {extras.removalWarning}
        </p>
        {problem !== undefined && <p role="alert">{problem}</p>}
      </Sheet>
    )
  }
  return (
    <Sheet open={open} title={name} closeLabel={common.close} onClose={onClose}>
      <Facts owned={owned} />
      <KeptOpinion owned={owned} />
      <div className={styles.actions}>
        <Button variant="danger" fullWidth onClick={() => setIsRemoving(true)}>
          <Trash2 className={styles.icon} aria-hidden="true" />
          {extras.remove}
        </Button>
      </div>
    </Sheet>
  )
}
