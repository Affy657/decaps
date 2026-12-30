import type { UseMutationResult } from '@tanstack/react-query'
import { Image, Pencil, User } from 'lucide-react'
import { useId, useState } from 'react'
import { Problem } from '@/features/account/Problem'
import type { MemberProfile, ReportSubject } from '@/shared/api/client'
import { Button } from '@/shared/components/Button/Button'
import { ChoiceCard } from '@/shared/components/ChoiceCard/ChoiceCard'
import { useTexts } from '@/shared/i18n/useTexts'
import styles from './ReportForm.module.css'

const ICONS = { photo: Image, username: User, description: Pencil }

function subjectsOf({ photo, description }: MemberProfile): readonly ReportSubject[] {
  return [
    ...(photo === null ? [] : ['photo' as const]),
    'username',
    ...(description === '' ? [] : ['description' as const]),
  ]
}

type ReportFormProps = {
  readonly member: MemberProfile
  readonly reporting: UseMutationResult<void, Error, ReportSubject>
}

export function ReportForm({ member, reporting }: ReportFormProps) {
  const { report } = useTexts()
  const group = useId()
  const [chosen, setChosen] = useState<ReportSubject>(member.photo === null ? 'username' : 'photo')
  if (reporting.isSuccess) return <output className={styles.choices}>{report.sentText}</output>
  return (
    <fieldset className={styles.choices} aria-label={report.title}>
      {subjectsOf(member).map((subject) => (
        <ChoiceCard
          key={subject}
          icon={ICONS[subject]}
          group={group}
          chosen={subject === chosen}
          onChoose={() => setChosen(subject)}
        >
          {report.subjects[subject]}
        </ChoiceCard>
      ))}
      <Problem error={reporting.error} />
      <Button
        variant="danger"
        fullWidth
        loading={reporting.isPending}
        onClick={() => reporting.mutate(chosen)}
      >
        {report.send}
      </Button>
    </fieldset>
  )
}
