import { useMutation } from '@tanstack/react-query'
import { Check, Globe } from 'lucide-react'
import { useId, useState } from 'react'
import { Cap } from '@/shared/components/Cap/Cap'
import { Card } from '@/shared/components/Card/Card'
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
import styles from './LanguageSetting.module.css'
import { Problem } from './Problem'
import { SettingsRow } from './SettingsRow'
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
    <Card>
      <label className={styles.option}>
        <input
          type="radio"
          name={group}
          className={styles.radio}
          checked={chosen}
          onChange={onChoose}
        />
        <span className={styles.name}>
          {option === 'phone' ? language.phone : LANGUAGE_NAMES[spoken]}
          {option === 'phone' && <small className={styles.today}>{language.today[spoken]}</small>}
        </span>
        <Cap tone={chosen ? 'brown' : 'open'}>
          {chosen && <Check className={styles.check} aria-hidden="true" />}
        </Cap>
      </label>
    </Card>
  )
}

export function LanguageSetting() {
  const { common, language } = useTexts()
  const { choice, choose } = useLanguageChoice()
  const { mutate: editProfile } = useEditProfile()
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
        closeLabel={common.close}
        onClose={() => setOpen(false)}
      >
        <fieldset className={styles.options} aria-label={language.title}>
          <p>{language.scope}</p>
          {LANGUAGE_CHOICES.map((option) => (
            <LanguageOption
              key={option}
              group={group}
              option={option}
              chosen={option === choice}
              onChoose={() => change.mutate(option)}
            />
          ))}
          <Problem error={change.error} />
          <p className={styles.note}>{language.limits}</p>
        </fieldset>
      </Sheet>
    </>
  )
}
