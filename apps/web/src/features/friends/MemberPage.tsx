import { ChevronLeft } from 'lucide-react'
import { Navigate, useParams } from 'react-router'
import { useProfile } from '@/features/account/useProfile'
import { ApiError } from '@/shared/api/errors'
import { ButtonLink } from '@/shared/components/Button/ButtonLink'
import { IconButton } from '@/shared/components/IconButton/IconButton'
import { MessageScreen } from '@/shared/components/MessageScreen/MessageScreen'
import { MissingFrame } from '@/shared/components/MessageScreen/MissingFrame'
import { Bubbles } from '@/shared/components/Rays/Bubbles'
import { focusOnMount } from '@/shared/focusOnMount'
import { useTexts } from '@/shared/i18n/useTexts'
import { PATHS } from '@/shared/paths'
import { useGoBack } from '@/shared/useGoBack'
import { Loaded } from './Loaded'
import { LoadingMembers } from './MemberList'
import styles from './MemberPage.module.css'
import { MemberDetails } from './MemberDetails'
import { ReportMember } from './ReportMember'
import { useMember } from './useFriends'

function MissingMember() {
  const texts = useTexts()
  return (
    <main className={styles.page}>
      <MessageScreen
        title={texts.profile.missing}
        titleRef={focusOnMount}
        description={texts.profile.missingText}
        picture={<MissingFrame />}
      >
        <ButtonLink to={PATHS.friends}>{texts.profile.seeFriends}</ButtonLink>
      </MessageScreen>
    </main>
  )
}

export function MemberPage() {
  const texts = useTexts()
  const goBack = useGoBack(PATHS.friends)
  const { username = '' } = useParams()
  const member = useMember(username)
  const { data: me } = useProfile()
  if (me?.username.toLowerCase() === username.toLowerCase()) {
    return <Navigate to={PATHS.profile} replace />
  }
  if (member.error instanceof ApiError && member.error.code === 'unknownMember') {
    return <MissingMember />
  }
  return (
    <main className={styles.page}>
      <Bubbles moving />
      <div className={styles.toolbar}>
        <IconButton
          icon={ChevronLeft}
          ariaLabel={texts.common.back}
          variant="raised"
          onClick={goBack}
        />
        {member.data && <ReportMember member={member.data} />}
      </div>
      <Loaded query={member} loading={<LoadingMembers />}>
        {(profile) => <MemberDetails member={profile} />}
      </Loaded>
    </main>
  )
}
