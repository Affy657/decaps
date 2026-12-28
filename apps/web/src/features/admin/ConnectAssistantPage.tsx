import { Check, X, type LucideIcon } from 'lucide-react'
import { useSearchParams } from 'react-router'
import { Problem } from '@/features/account/Problem'
import { Screen } from '@/features/friends/Screen'
import { Button } from '@/shared/components/Button/Button'
import { ButtonLink } from '@/shared/components/Button/ButtonLink'
import { Card } from '@/shared/components/Card/Card'
import { usePageTexts } from '@/shared/i18n/pageTexts'
import { useTexts } from '@/shared/i18n/useTexts'
import { PATHS } from '@/shared/paths'
import { useGoBack } from '@/shared/useGoBack'
import pages from './AdminPages.module.css'
import { readAssistantRequest } from './assistantRequest'
import styles from './ConnectAssistantPage.module.css'
import { useApproveAssistant } from './useAssistant'

type ActionsProps = {
  readonly title: string
  readonly icon: LucideIcon
  readonly actions: readonly string[]
}

function Actions({ title, icon: Icon, actions }: ActionsProps) {
  return (
    <section className={styles.actions}>
      <h2 className={pages.heading}>{title}</h2>
      <ul className={styles.list}>
        {actions.map((action) => (
          <li key={action} className={styles.action}>
            <Icon className={pages.icon} aria-hidden="true" />
            {action}
          </li>
        ))}
      </ul>
    </section>
  )
}

export function ConnectAssistantPage() {
  const { admin } = useTexts()
  const { assistant } = usePageTexts()
  const goBack = useGoBack(PATHS.assistant)
  const [address] = useSearchParams()
  const { error, isPending, isSuccess, mutate } = useApproveAssistant()
  return (
    <Screen title={admin.connectAssistant} onBack={goBack}>
      <div className={styles.page}>
        <Card className={styles.card}>
          <Actions title={assistant.allowed} icon={Check} actions={assistant.allowedActions} />
          <Actions title={assistant.refused} icon={X} actions={assistant.refusedActions} />
        </Card>
        <p className={pages.text}>{assistant.onlyIfYouAsked}</p>
        <Problem error={error} />
        <Button
          fullWidth
          loading={isPending || isSuccess}
          onClick={() => mutate(readAssistantRequest(address))}
        >
          {assistant.approve}
        </Button>
        <ButtonLink variant="secondary" to={PATHS.assistant} replace>
          {assistant.refuse}
        </ButtonLink>
      </div>
    </Screen>
  )
}
