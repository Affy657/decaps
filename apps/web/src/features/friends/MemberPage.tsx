import { ChevronLeft } from 'lucide-react'
import { IconButton } from '@/shared/components/IconButton/IconButton'
import { Bubbles } from '@/shared/components/Rays/Bubbles'
import { useTexts } from '@/shared/i18n/useTexts'
import { PATHS } from '@/shared/paths'
import { useGoBack } from '@/shared/useGoBack'
import { BlockMember } from './BlockMember'
import { Loaded } from './Loaded'
import { MemberDetails } from './MemberDetails'
import { MemberGate } from './MemberGate'
import { LoadingMembers } from './MemberList'
import styles from './MemberPage.module.css'
import { ReportMember } from './ReportMember'

export function MemberPage() {
  const texts = useTexts()
  const goBack = useGoBack(PATHS.friends)
  return (
    <MemberGate>
      {(member) => (
        <main className={styles.page}>
          <Bubbles moving />
          <div className={styles.toolbar}>
            <IconButton
              icon={ChevronLeft}
              ariaLabel={texts.common.back}
              variant="raised"
              onClick={goBack}
            />
            {member.data && (
              <div className={styles.actions}>
                <ReportMember member={member.data} />
                <BlockMember username={member.data.username} />
              </div>
            )}
          </div>
          <Loaded query={member} loading={<LoadingMembers />}>
            {(profile) => <MemberDetails member={profile} />}
          </Loaded>
        </main>
      )}
    </MemberGate>
  )
}
