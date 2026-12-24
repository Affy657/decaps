import { Check } from 'lucide-react'
import { useState, type SubmitEvent } from 'react'
import { Problem } from '@/features/account/Problem'
import type { WholeEntry } from '@/shared/api/client'
import { Button } from '@/shared/components/Button/Button'
import { useTexts } from '@/shared/i18n/useTexts'
import { BeerFields } from './BeerFields'
import { correctionOf, draftOf, type CorrectionDraft } from './correction'
import styles from './CorrectionForm.module.css'
import { useCorrectBeer } from './useAdmin'
import { useKeptDraft } from './useKeptDraft'

export function EntryForm({ entry }: { readonly entry: WholeEntry }) {
  const { admin } = useTexts()
  const saving = useCorrectBeer(entry.id)
  const [draft, setDraft] = useKeptDraft(`${entry.id} facts`, draftOf(entry))
  const [isRefused, setIsRefused] = useState(false)
  const correction = correctionOf(draft, entry)

  const change = (changed: CorrectionDraft) => {
    setDraft(changed)
    saving.reset()
  }
  const submit = (event: SubmitEvent) => {
    event.preventDefault()
    setIsRefused(correction === null)
    if (correction !== null && !saving.isPending) saving.mutate(correction)
  }

  return (
    <form className={styles.form} onSubmit={submit}>
      <BeerFields draft={draft} onChange={change} />
      {isRefused && correction === null && (
        <p role="alert" className={styles.hint}>
          {admin.incomplete}
        </p>
      )}
      <Problem error={saving.error} />
      <Button type="submit" fullWidth loading={saving.isPending}>
        <Check className={styles.icon} aria-hidden="true" />
        {admin.saveBeer}
      </Button>
      <output className={styles.hint}>{saving.isSuccess && admin.saved}</output>
    </form>
  )
}
