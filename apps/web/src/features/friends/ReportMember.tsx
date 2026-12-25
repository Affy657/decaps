import { useMutation } from '@tanstack/react-query'
import { Flag, Image, Pencil, User } from 'lucide-react'
import { useId, useState } from 'react'
import { Problem } from '@/features/account/Problem'
import type { MemberProfile, ReportSubject } from '@/shared/api/client'
import { Button } from '@/shared/components/Button/Button'
import { ChoiceCard } from '@/shared/components/ChoiceCard/ChoiceCard'
import { IconButton } from '@/shared/components/IconButton/IconButton'
import { Sheet } from '@/shared/components/Sheet/Sheet'
import { useTexts } from '@/shared/i18n/useTexts'
import { reportMember } from './friendsApi'
import styles from './ReportMember.module.css'

const ICONS = { photo: Image, username: User, description: Pencil }

function subjectsOf({ photo, description }: MemberProfile): readonly ReportSubject[] {
  return [
    ...(photo === null ? [] : ['photo' as const]),
    'username',
    ...(description === '' ? [] : ['description' as const]),
  ]
}

export function ReportMember({ member }: { readonly member: MemberProfile }) {
  const { common, report } = useTexts()
  const { username } = member
  const subjects = subjectsOf(member)
  const group = useId()
  const [open, setOpen] = useState(false)
  const firstSubject = member.photo === null ? 'username' : 'photo'
  const [chosen, setChosen] = useState<ReportSubject>(firstSubject)
  const sending = useMutation({
    networkMode: 'always',
    mutationFn: async (subject: ReportSubject) => reportMember(username, subject),
  })

  const start = () => {
    sending.reset()
    setChosen(firstSubject)
    setOpen(true)
  }

  return (
    <>
      <IconButton icon={Flag} ariaLabel={report.open(username)} variant="raised" onClick={start} />
      <Sheet
        open={open}
        title={sending.isSuccess ? report.sentTitle : report.title}
        info={
          sending.isSuccess
            ? undefined
            : { ariaLabel: common.about(report.title), text: report.text(username) }
        }
        closeLabel={common.close}
        onClose={() => setOpen(false)}
      >
        {sending.isSuccess ? (
          <output className={styles.choices}>{report.sentText}</output>
        ) : (
          <fieldset className={styles.choices} aria-label={report.title}>
            {subjects.map((subject) => (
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
            <Problem error={sending.error} />
            <Button
              variant="danger"
              fullWidth
              loading={sending.isPending}
              onClick={() => sending.mutate(chosen)}
            >
              {report.send}
            </Button>
          </fieldset>
        )}
      </Sheet>
    </>
  )
}
