import { Check, Merge } from 'lucide-react'
import { useState, type SubmitEvent } from 'react'
import { Problem } from '@/features/account/Problem'
import type { AdditionToCheck } from '@/shared/api/client'
import { Button } from '@/shared/components/Button/Button'
import { ButtonLink } from '@/shared/components/Button/ButtonLink'
import { BEER_FORMATS, FORMAT_KINDS, volumeOf } from '@/shared/domain/format'
import { useTexts } from '@/shared/i18n/useTexts'
import { mergePath } from './adminPaths'
import { BeerFields } from './BeerFields'
import { correctionOf, draftOf } from './correction'
import styles from './CorrectionForm.module.css'
import { RejectAddition } from './RejectAddition'
import { SelectField } from './SelectField'
import { useApprove } from './useAdmin'

type CorrectionFormProps = {
  readonly addition: AdditionToCheck
  readonly onHandled: () => void
}

export function CorrectionForm({ addition, onHandled }: CorrectionFormProps) {
  const { admin, beer } = useTexts()
  const approval = useApprove(addition)
  const [draft, setDraft] = useState(() => draftOf(addition.beer))
  const [isRefused, setIsRefused] = useState(false)
  const isBeer = addition.kind === 'newBeer'
  const correction = isBeer ? correctionOf(draft) : null
  const incomplete = isBeer && correction === null

  const submit = (event: SubmitEvent) => {
    event.preventDefault()
    setIsRefused(incomplete)
    if (incomplete || approval.isPending) return
    approval.mutate({ correction, format: draft.format }, { onSuccess: onHandled })
  }

  return (
    <form className={styles.form} onSubmit={submit}>
      {isBeer && <BeerFields draft={draft} onChange={setDraft} />}
      <SelectField
        label={admin.format}
        choices={BEER_FORMATS}
        value={draft.format}
        nameOf={(format) =>
          admin.formatName(beer.formatKinds[FORMAT_KINDS[format]], beer.volume(volumeOf(format)))
        }
        onChange={(format) => setDraft({ ...draft, format })}
      />
      {isRefused && incomplete && (
        <p role="alert" className={styles.hint}>
          {admin.incomplete}
        </p>
      )}
      <Problem error={approval.error} />
      <Button type="submit" fullWidth loading={approval.isPending}>
        <Check className={styles.icon} aria-hidden="true" />
        {isBeer ? admin.approveBeer : admin.approveCode}
      </Button>
      {isBeer && (
        <ButtonLink to={mergePath(addition.beer)} variant="ghost">
          <Merge className={styles.icon} aria-hidden="true" />
          {admin.mergeThis}
        </ButtonLink>
      )}
      <RejectAddition addition={addition} onHandled={onHandled} />
    </form>
  )
}
