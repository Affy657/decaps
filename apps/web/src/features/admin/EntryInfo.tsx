import { Check, Plus } from 'lucide-react'
import { useState, type SubmitEvent } from 'react'
import { Problem } from '@/features/account/Problem'
import type { WholeEntry } from '@/shared/api/client'
import { Button } from '@/shared/components/Button/Button'
import { ButtonLink } from '@/shared/components/Button/ButtonLink'
import { useTexts } from '@/shared/i18n/useTexts'
import styles from './AdminPages.module.css'
import { NEW_BREWERY_PATH } from './adminPaths'
import formStyles from './CorrectionForm.module.css'
import { SelectField } from './SelectField'
import { draftOfStory, storyOf, type StoryDraft } from './story'
import { StoryFields } from './StoryFields'
import { useBreweries, useInformBeer } from './useAdmin'
import { useKeptDraft } from './useKeptDraft'
import { useAdminTexts } from './useAdminTexts'

type InfoDraft = {
  readonly brewery: string | null
  readonly story: StoryDraft
}

export function EntryInfo({ entry: { id, info } }: { readonly entry: WholeEntry }) {
  const { beerInfo } = useTexts()
  const admin = useAdminTexts()
  const { data: breweries = [], error } = useBreweries()
  const saving = useInformBeer(id)
  const [isRefused, setIsRefused] = useState(false)
  const [draft, setDraft] = useKeptDraft<InfoDraft>(`${id} info`, {
    brewery: info?.brewery ?? null,
    story: draftOfStory(info?.story ?? null),
  })
  const story = storyOf(draft.story)

  const change = (changed: InfoDraft) => {
    setDraft(changed)
    saving.reset()
  }
  const submit = (event: SubmitEvent) => {
    event.preventDefault()
    setIsRefused(story === undefined)
    if (story !== undefined && !saving.isPending) saving.mutate({ brewery: draft.brewery, story })
  }

  return (
    <section className={styles.details}>
      <h2 className={styles.heading}>{beerInfo.title}</h2>
      <form className={formStyles.form} onSubmit={submit}>
        <SelectField
          label={beerInfo.brewery}
          choices={breweries.map((brewery) => brewery.id)}
          value={draft.brewery}
          nameOf={(choice) => breweries.find((brewery) => brewery.id === choice)?.name ?? choice}
          onChange={(brewery) => change({ ...draft, brewery })}
        />
        <Problem error={error} />
        <ButtonLink to={NEW_BREWERY_PATH} variant="ghost">
          <Plus className={styles.icon} aria-hidden="true" />
          {admin.addBrewery}
        </ButtonLink>
        <StoryFields
          draft={draft.story}
          onChange={(changed) => change({ ...draft, story: changed })}
        />
        {isRefused && story === undefined && (
          <p role="alert" className={formStyles.hint}>
            {admin.incompleteStory}
          </p>
        )}
        <Problem error={saving.error} />
        <Button type="submit" fullWidth loading={saving.isPending}>
          <Check className={styles.icon} aria-hidden="true" />
          {admin.saveInfo}
        </Button>
        <output className={formStyles.hint}>{saving.isSuccess && admin.saved}</output>
      </form>
    </section>
  )
}
