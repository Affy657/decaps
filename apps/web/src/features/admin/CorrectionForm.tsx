import { Barcode, Check, Merge } from 'lucide-react'
import { useState, type SubmitEvent } from 'react'
import { Problem } from '@/features/account/Problem'
import type { AdditionToCheck } from '@/shared/api/client'
import { Button } from '@/shared/components/Button/Button'
import { ButtonLink } from '@/shared/components/Button/ButtonLink'
import { BEER_FORMATS } from '@/shared/domain/format'
import { entryPath, mergePath } from './adminPaths'
import { BeerFields } from './BeerFields'
import { correctionOf, draftOf } from './correction'
import styles from './CorrectionForm.module.css'
import { RejectAddition } from './RejectAddition'
import { SelectField } from './SelectField'
import { useApprove } from './useAdmin'
import { useFormatName } from './useFormatName'
import { useKeptDraft } from './useKeptDraft'
import { useAdminTexts } from './useAdminTexts'

type CorrectionFormProps = {
  readonly addition: AdditionToCheck
  readonly onHandled: () => void
}

export function CorrectionForm({ addition, onHandled }: CorrectionFormProps) {
  const admin = useAdminTexts()
  const formatName = useFormatName()
  const approval = useApprove(addition)
  const { id, beer } = addition
  const [facts, setFacts] = useKeptDraft(`${id} facts`, draftOf(beer))
  const [format, setFormat] = useKeptDraft(`${id} format`, beer.format)
  const [isRefused, setIsRefused] = useState(false)
  const isBeer = addition.kind === 'newBeer'
  const isPhoto = addition.kind === 'photo'
  const correction = isBeer ? correctionOf(facts, addition.beer) : null
  const incomplete = isBeer && correction === null

  const submit = (event: SubmitEvent) => {
    event.preventDefault()
    setIsRefused(incomplete)
    if (incomplete || approval.isPending) return
    approval.mutate({ correction, format }, { onSuccess: onHandled })
  }

  return (
    <form className={styles.form} onSubmit={submit}>
      {isBeer && <BeerFields draft={facts} onChange={setFacts} />}
      {!isPhoto && (
        <SelectField
          label={admin.format}
          choices={BEER_FORMATS}
          value={format}
          nameOf={formatName}
          onChange={setFormat}
        />
      )}
      {isRefused && incomplete && (
        <p role="alert" className={styles.hint}>
          {admin.incomplete}
        </p>
      )}
      <Problem error={approval.error} />
      <Button type="submit" fullWidth loading={approval.isPending}>
        <Check className={styles.icon} aria-hidden="true" />
        {admin.approveAddition[addition.kind]}
      </Button>
      {(isBeer || isPhoto) && (
        <ButtonLink to={entryPath(beer.id)} variant="ghost">
          <Barcode className={styles.icon} aria-hidden="true" />
          {admin.photoAndCodes}
        </ButtonLink>
      )}
      {isBeer && (
        <ButtonLink to={mergePath(beer)} variant="ghost">
          <Merge className={styles.icon} aria-hidden="true" />
          {admin.mergeThis}
        </ButtonLink>
      )}
      <RejectAddition addition={addition} onHandled={onHandled} />
    </form>
  )
}
