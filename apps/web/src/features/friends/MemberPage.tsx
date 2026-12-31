import { ChevronLeft } from 'lucide-react'
import type { ReactNode } from 'react'
import { BadgeHeader } from '@/features/profile/BadgeHeader'
import { MemberWords } from '@/features/profile/MemberWords'
import { TiltedBadge } from '@/features/profile/TiltedBadge'
import type { MemberProfile } from '@/shared/api/client'
import { GhostBadge } from '@/shared/components/Ghosts/GhostBadge'
import { IconButton } from '@/shared/components/IconButton/IconButton'
import { Bubbles } from '@/shared/components/Rays/Bubbles'
import { focusOnMount } from '@/shared/focusOnMount'
import { useTexts } from '@/shared/i18n/useTexts'
import { Loaded } from '@/shared/page/Loaded'
import { PATHS } from '@/shared/paths'
import { useGoBack } from '@/shared/useGoBack'
import layoutStyles from '@/styles/layout.module.css'
import { FollowButton } from './FollowButton'
import { GhostMember, GhostMemberWords } from './GhostMember'
import { MemberDetails } from './MemberDetails'
import { MemberGate } from './MemberGate'
import { MemberMenu } from './MemberMenu'
import styles from './MemberPage.module.css'

function MemberHeader({ member }: { readonly member: MemberProfile | undefined }) {
  const { common } = useTexts()
  const goBack = useGoBack(PATHS.friends)
  return (
    <BadgeHeader
      start={
        <IconButton
          icon={ChevronLeft}
          ariaLabel={common.back}
          variant="highlighted"
          onClick={goBack}
        />
      }
      badge={member === undefined ? <GhostBadge /> : <TiltedBadge member={member} />}
      end={member !== undefined && <MemberMenu member={member} />}
    >
      {member === undefined ? (
        <GhostMemberWords />
      ) : (
        <>
          <MemberWords
            username={member.username}
            description={member.description}
            nameRef={focusOnMount}
          />
          <FollowButton member={member} place="profile" />
        </>
      )}
    </BadgeHeader>
  )
}

export function MemberPage({ seriesFigure }: { readonly seriesFigure: ReactNode }) {
  return (
    <MemberGate>
      {(member) => (
        <main className={styles.page}>
          <Bubbles moving behindPage />
          <MemberHeader member={member.data} />
          <div className={layoutStyles.fillingColumn}>
            <Loaded query={member} loading={<GhostMember />}>
              {(profile) => <MemberDetails member={profile} seriesFigure={seriesFigure} />}
            </Loaded>
          </div>
        </main>
      )}
    </MemberGate>
  )
}
