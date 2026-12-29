import { Check } from 'lucide-react'
import { useState, type SubmitEvent } from 'react'
import { Problem } from '@/features/account/Problem'
import type { ExtraToCheck } from '@/shared/api/client'
import { Button } from '@/shared/components/Button/Button'
import { Field } from '@/shared/components/Field/Field'
import { isBeerName, keptBeerName, LONGEST_BEER_NAME } from '@/shared/domain/beer'
import { BEER_FORMATS } from '@/shared/domain/format'
import { useTexts } from '@/shared/i18n/useTexts'
import { CatalogPhotoPicker } from './CatalogPhotoPicker'
import styles from './CorrectionForm.module.css'
import { Rejection } from './Rejection'
import { SelectField } from './SelectField'
import { useApproveExtra, useRejectExtra, useReplaceExtraPhoto } from './useAdmin'
import { useAdminTexts } from './useAdminTexts'
import { useFormatName } from './useFormatName'
import { useKeptDraft } from './useKeptDraft'

const REASONS = ['fakeBeer', 'offTopicPhoto', 'offensiveContent'] as const

type ExtraFormProps = {
  readonly addition: ExtraToCheck
  readonly onHandled: () => void
}

export function ExtraForm({ addition, onHandled }: ExtraFormProps) {
  const admin = useAdminTexts()
  const { extras } = useTexts()
  const formatName = useFormatName()
  const approval = useApproveExtra(addition.id)
  const rejection = useRejectExtra(addition.id)
  const { id, extra, member } = addition
  const replacing = useReplaceExtraPhoto(extra.id)
  const [name, setName] = useKeptDraft(`${id} name`, extra.name)
  const [format, setFormat] = useKeptDraft(`${id} format`, extra.format)
  const [isRefused, setIsRefused] = useState(false)
  const isNamed = isBeerName(name)

  const submit = (event: SubmitEvent) => {
    event.preventDefault()
    setIsRefused(!isNamed)
    if (!isNamed || approval.isPending) return
    approval.mutate({ name: keptBeerName(name), format }, { onSuccess: onHandled })
  }

  return (
    <form className={styles.form} onSubmit={submit}>
      <CatalogPhotoPicker
        format={extra.format}
        isPhotographed={extra.catalogPhoto !== null}
        replacing={replacing}
      />
      <Field label={extras.name} error={isRefused && !isNamed ? extras.nameMissing : undefined}>
        {(control) => (
          <input
            {...control}
            type="text"
            autoComplete="off"
            maxLength={LONGEST_BEER_NAME}
            value={name}
            onChange={({ target }) => setName(target.value)}
          />
        )}
      </Field>
      <SelectField
        label={admin.format}
        choices={BEER_FORMATS}
        value={format}
        nameOf={formatName}
        onChange={(chosen) => setFormat(chosen ?? extra.format)}
      />
      <Problem error={approval.error} />
      <Button type="submit" fullWidth loading={approval.isPending}>
        <Check className={styles.icon} aria-hidden="true" />
        {admin.approveExtra}
      </Button>
      <Rejection
        texts={admin.rejectExtra}
        member={member}
        reasons={REASONS}
        rejection={rejection}
        onHandled={onHandled}
      />
    </form>
  )
}
