import { Bot, Unplug } from 'lucide-react'
import { useState } from 'react'
import { Loaded } from '@/features/friends/Loaded'
import { LoadingMembers } from '@/features/friends/MemberList'
import { Screen } from '@/features/friends/Screen'
import type { AssistantAccess } from '@/shared/api/client'
import { Card } from '@/shared/components/Card/Card'
import { usePageTexts } from '@/shared/i18n/pageTexts'
import { useTexts } from '@/shared/i18n/useTexts'
import { PATHS } from '@/shared/paths'
import { useGoBack } from '@/shared/useGoBack'
import pages from './AdminPages.module.css'
import { AssistantFacts } from './AssistantFacts'
import styles from './AssistantPage.module.css'
import { AssistantRepairs } from './AssistantRepairs'
import { ConfirmedAction } from './ConfirmedAction'
import { CopyButton } from './CopyButton'
import { useAssistant, useCloseAssistant } from './useAssistant'

type OpenAccessProps = { readonly access: AssistantAccess; readonly readAt: number }

function OpenAccess({ access, readAt }: OpenAccessProps) {
  const { assistant, devices } = usePageTexts()
  const closing = useCloseAssistant()
  return (
    <Card className={styles.access}>
      <Bot className={pages.largeIcon} aria-hidden="true" />
      <div>
        <h2 className={pages.heading}>{assistant.connectedUntil(new Date(access.expiresAt))}</h2>
        <p>{devices.lastVisit(new Date(access.lastUsedAt), new Date(readAt))}</p>
      </div>
      <ConfirmedAction
        texts={assistant.disconnect}
        change={closing}
        variant="ghostDanger"
        icon={<Unplug className={pages.icon} aria-hidden="true" />}
        onConfirm={() => closing.mutate()}
      />
    </Card>
  )
}

function ClosedAccess({ address }: { readonly address: string }) {
  const { assistant } = usePageTexts()
  return (
    <Card className={styles.access}>
      <Bot className={pages.largeIcon} aria-hidden="true" />
      <div>
        <h2 className={pages.heading}>{assistant.off}</h2>
        <p>{assistant.howTo}</p>
      </div>
      <p className={styles.address}>{address}</p>
      <CopyButton text={address}>{assistant.copyAddress}</CopyButton>
    </Card>
  )
}

export function AssistantPage() {
  const { admin, common } = useTexts()
  const { assistant } = usePageTexts()
  const goBack = useGoBack(PATHS.reviews)
  const [listPages, setListPages] = useState(1)
  const query = useAssistant(listPages)
  const readMore = () => setListPages(listPages + 1)
  return (
    <Screen
      title={admin.assistant}
      info={{ ariaLabel: common.about(admin.assistant), text: assistant.info }}
      onBack={goBack}
    >
      <div className={styles.page}>
        <Loaded query={query} loading={<LoadingMembers />}>
          {({ address, access, repairCount, repairs, factCount, facts }) => (
            <>
              <div className={pages.section}>
                {access === null ? (
                  <ClosedAccess address={address} />
                ) : (
                  <OpenAccess access={access} readAt={query.dataUpdatedAt} />
                )}
              </div>
              <AssistantRepairs
                repairs={repairs}
                count={repairCount}
                readAt={query.dataUpdatedAt}
                isReadingMore={query.isPlaceholderData}
                onReadMore={readMore}
              />
              <AssistantFacts
                facts={facts}
                count={factCount}
                readAt={query.dataUpdatedAt}
                isReadingMore={query.isPlaceholderData}
                onReadMore={readMore}
              />
            </>
          )}
        </Loaded>
      </div>
    </Screen>
  )
}
