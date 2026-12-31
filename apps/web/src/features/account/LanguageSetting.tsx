import { useMutation } from '@tanstack/react-query'
import { Globe } from 'lucide-react'
import { useId, useState } from 'react'
import { ChoiceCard } from '@/shared/components/ChoiceCard/ChoiceCard'
import { Sheet } from '@/shared/components/Sheet/Sheet'
import {
  LANGUAGE_CHOICES,
  LANGUAGE_NAMES,
  languageOf,
  MEMBER_LANGUAGES,
  type LanguageChoice,
} from '@/shared/i18n/languages'
import { useLanguageChoice } from '@/shared/i18n/useLanguageChoice'
import { useTexts } from '@/shared/i18n/useTexts'
import { Problem } from '@/shared/page/Problem'
import { SettingsRow } from '@/shared/page/SettingsRow'
import styles from './LanguageSetting.module.css'
import { useEditProfile } from './useProfile'

type LanguageOptionProps = {
  readonly group: string
  readonly option: LanguageChoice
  readonly chosen: boolean
  readonly onChoose: () => void
}

function LanguageOption({ group, option, chosen, onChoose }: LanguageOptionProps) {
  const { language } = useTexts()
  const spoken = languageOf(option)
  return (
    <ChoiceCard group={group} chosen={chosen} onChoose={onChoose}>
      {option === 'phone' ? language.phone : LANGUAGE_NAMES[spoken]}
      {option === 'phone' && <small className={styles.today}>{language.today[spoken]}</small>}
    </ChoiceCard>
  )
}

export function LanguageSetting() {
  const { common, language } = useTexts()
  const { choice, choose } = useLanguageChoice()
  const { mutate: editProfile, error: unsaved } = useEditProfile()
  const change = useMutation({
    networkMode: 'always',
    mutationFn: choose,
    onSuccess: (_, option) => editProfile({ language: MEMBER_LANGUAGES[languageOf(option)] }),
    scope: { id: 'language' },
  })
  const [open, setOpen] = useState(false)
  const group = useId()

  return (
    <>
      <SettingsRow
        icon={Globe}
        label={language.title}
        value={LANGUAGE_NAMES[languageOf(choice)]}
        onClick={() => setOpen(true)}
      />
      <Sheet
        open={open}
        title={language.title}
        info={{ title: language.title, text: language.scope }}
        closeLabel={common.close}
        onClose={() => setOpen(false)}
      >
        <fieldset className={styles.options} aria-label={language.title}>
          {LANGUAGE_CHOICES.map((option) => (
            <LanguageOption
              key={option}
              group={group}
              option={option}
              chosen={option === choice}
              onChoose={() => change.mutate(option)}
            />
          ))}
          <Problem error={change.error ?? unsaved} />
        </fieldset>
      </Sheet>
    </>
  )
}
