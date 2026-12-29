import { Check } from 'lucide-react'
import { useMemo, useState, type SubmitEvent } from 'react'
import { Problem } from '@/features/account/Problem'
import { Button } from '@/shared/components/Button/Button'
import { Field } from '@/shared/components/Field/Field'
import { COUNTRIES } from '@/shared/domain/country'
import { countryName } from '@/shared/i18n/countryName'
import { useTexts } from '@/shared/i18n/useTexts'
import styles from './CorrectionForm.module.css'
import { breweryOf, type BreweryDraft } from './brewery'
import { SelectField } from './SelectField'
import { StoryFields } from './StoryFields'
import { useSaveBrewery } from './useAdmin'
import { useKeptDraft } from './useKeptDraft'
import { useAdminTexts } from './useAdminTexts'

const LONGEST_NAME = 80

type BreweryFormProps = {
  readonly brewery: string
  readonly start: BreweryDraft
  readonly onSaved: () => void
}

type TypedFact = 'name' | 'city' | 'foundedIn' | 'coordinates'

export function BreweryForm({ brewery, start, onSaved }: BreweryFormProps) {
  const texts = useTexts()
  const admin = useAdminTexts()
  const saving = useSaveBrewery(brewery)
  const [draft, setDraft] = useKeptDraft(`${brewery} brewery`, start)
  const [isRefused, setIsRefused] = useState(false)
  const described = breweryOf(draft)
  const countries = useMemo(
    () =>
      COUNTRIES.toSorted((one, other) =>
        countryName(one, texts).localeCompare(countryName(other, texts)),
      ),
    [texts],
  )

  const change = (changed: Partial<BreweryDraft>) => {
    setDraft({ ...draft, ...changed })
    saving.reset()
  }
  const submit = (event: SubmitEvent) => {
    event.preventDefault()
    setIsRefused(described === null)
    if (described !== null && !saving.isPending) saving.mutate(described, { onSuccess: onSaved })
  }
  const typed = (fact: TypedFact, inputMode?: 'numeric') => (
    <Field label={admin.breweryFacts[fact]}>
      {(control) => (
        <input
          {...control}
          type="text"
          inputMode={inputMode}
          autoComplete="off"
          maxLength={LONGEST_NAME}
          value={draft[fact]}
          onChange={(event) => change({ [fact]: event.target.value })}
        />
      )}
    </Field>
  )

  return (
    <form className={styles.form} onSubmit={submit}>
      {typed('name')}
      <SelectField
        label={admin.breweryFacts.country}
        choices={countries}
        value={draft.country}
        nameOf={(country) => countryName(country, texts)}
        onChange={(country) => change({ country })}
      />
      <div className={styles.pair}>
        {typed('city')}
        {typed('foundedIn', 'numeric')}
      </div>
      {typed('coordinates')}
      <StoryFields draft={draft.story} onChange={(story) => change({ story })} />
      {isRefused && described === null && (
        <p role="alert" className={styles.hint}>
          {admin.incompleteBrewery}
        </p>
      )}
      <Problem error={saving.error} />
      <Button type="submit" fullWidth loading={saving.isPending}>
        <Check className={styles.icon} aria-hidden="true" />
        {admin.saveBrewery}
      </Button>
    </form>
  )
}
