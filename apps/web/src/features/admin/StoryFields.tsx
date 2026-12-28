import { Field } from '@/shared/components/Field/Field'
import { useTexts } from '@/shared/i18n/useTexts'
import { LONGEST_STORY, type StoryDraft } from './story'

const LINES = 5
const LANGUAGES = ['french', 'english'] as const

type StoryFieldsProps = {
  readonly draft: StoryDraft
  readonly onChange: (draft: StoryDraft) => void
}

export function StoryFields({ draft, onChange }: StoryFieldsProps) {
  const { admin } = useTexts()
  return LANGUAGES.map((language) => (
    <Field
      key={language}
      label={admin.storyIn[language]}
      aside={admin.storyLength(draft[language].length, LONGEST_STORY)}
    >
      {(control) => (
        <textarea
          {...control}
          rows={LINES}
          maxLength={LONGEST_STORY}
          value={draft[language]}
          onChange={(event) => onChange({ ...draft, [language]: event.target.value })}
        />
      )}
    </Field>
  ))
}
