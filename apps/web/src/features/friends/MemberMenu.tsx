import { useMutation } from '@tanstack/react-query'
import { Ban, Flag } from 'lucide-react'
import { useState } from 'react'
import { useNavigate } from 'react-router'
import { ActionsMenu } from '@/features/collection/ActionsMenu'
import styles from '@/features/collection/ActionsMenu.module.css'
import type { MemberProfile, ReportSubject } from '@/shared/api/client'
import { Button } from '@/shared/components/Button/Button'
import { useTexts } from '@/shared/i18n/useTexts'
import { PATHS } from '@/shared/paths'
import { BlockQuestion } from './BlockQuestion'
import { reportMember } from './friendsApi'
import { ReportForm } from './ReportForm'
import { useBlockMember } from './useBlocks'

type Step = 'actions' | 'report' | 'block'

export function MemberMenu({ member }: { readonly member: MemberProfile }) {
  const { block, report } = useTexts()
  const navigate = useNavigate()
  const { username } = member
  const [open, setOpen] = useState(false)
  const [step, setStep] = useState<Step>('actions')
  const reporting = useMutation({
    networkMode: 'always',
    mutationFn: async (subject: ReportSubject) => reportMember(username, subject),
  })
  const blocking = useBlockMember(username)

  const start = () => {
    reporting.reset()
    blocking.reset()
    setStep('actions')
    setOpen(true)
  }
  const close = () => {
    if (!blocking.isPending) setOpen(false)
  }
  const leave = () => void navigate(PATHS.friends, { replace: true })
  const menu = { open, look: 'highlighted', onOpen: start, onClose: close } as const

  if (step === 'report') {
    return (
      <ActionsMenu
        {...menu}
        title={reporting.isSuccess ? report.sentTitle : report.title}
        info={
          reporting.isSuccess ? undefined : { title: report.title, text: report.text(username) }
        }
      >
        <ReportForm member={member} reporting={reporting} />
      </ActionsMenu>
    )
  }
  if (step === 'block') {
    return (
      <ActionsMenu {...menu} title={block.question(username)}>
        <BlockQuestion
          username={username}
          blocking={blocking}
          onBlock={() => blocking.mutate(undefined, { onSuccess: leave })}
          onKeep={close}
        />
      </ActionsMenu>
    )
  }
  return (
    <ActionsMenu {...menu} title={username}>
      <div className={styles.actions}>
        <Button variant="secondary" fullWidth onClick={() => setStep('report')}>
          <Flag className={styles.icon} aria-hidden="true" />
          {report.open(username)}
        </Button>
        <Button variant="danger" fullWidth onClick={() => setStep('block')}>
          <Ban className={styles.icon} aria-hidden="true" />
          {block.open(username)}
        </Button>
      </div>
    </ActionsMenu>
  )
}
