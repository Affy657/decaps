import type { UseQueryResult } from '@tanstack/react-query'
import type { ReactNode } from 'react'
import { Navigate, useParams } from 'react-router'
import { useProfile } from '@/features/account/useProfile'
import type { MemberProfile } from '@/shared/api/client'
import { ApiError } from '@/shared/api/errors'
import { ButtonLink } from '@/shared/components/Button/ButtonLink'
import { MessageScreen } from '@/shared/components/MessageScreen/MessageScreen'
import { MissingFrame } from '@/shared/components/MessageScreen/MissingFrame'
import { focusOnMount } from '@/shared/focusOnMount'
import { useTexts } from '@/shared/i18n/useTexts'
import { PATHS } from '@/shared/paths'
import styles from './MemberPage.module.css'
import { useMember } from './useFriends'

type MemberGateProps = {
  readonly children: (member: UseQueryResult<MemberProfile>) => ReactNode
}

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

const isSameMember = (username: string | undefined, other: string | undefined) =>
  username !== undefined && username.toLowerCase() === other?.toLowerCase()

export function MemberGate({ children }: MemberGateProps) {
  const { username = '' } = useParams()
  const member = useMember(username)
  const { data: me } = useProfile()
  if (isSameMember(me?.username, username) || isSameMember(me?.username, member.data?.username)) {
    return <Navigate to={PATHS.profile} replace />
  }
  if (member.error instanceof ApiError && member.error.code === 'unknownMember') {
    return <MissingMember />
  }
  return <>{children(member)}</>
}
