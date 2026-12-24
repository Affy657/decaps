import type { UseQueryResult } from '@tanstack/react-query'
import { Users } from 'lucide-react'
import type { ReactNode } from 'react'
import type { MemberSummary } from '@/shared/api/client'
import { ButtonLink } from '@/shared/components/Button/ButtonLink'
import { Cap } from '@/shared/components/Cap/Cap'
import { useTexts } from '@/shared/i18n/useTexts'
import { PATHS } from '@/shared/paths'
import { useGoBack } from '@/shared/useGoBack'
import { EmptyPanel } from './EmptyPanel'
import { Loaded } from './Loaded'
import { LoadingMembers, MemberList } from './MemberList'
import styles from './MembersPage.module.css'
import { Screen } from './Screen'
import { ShareMyLink } from './ShareMyLink'
import { useFollowers, useFollowing } from './useFriends'

type MembersPageProps = {
  readonly query: UseQueryResult<readonly MemberSummary[]>
  readonly titleOf: (members: readonly MemberSummary[]) => string
  readonly hint: string
  readonly empty: ReactNode
}

function MembersPage({ query, titleOf, hint, empty }: MembersPageProps) {
  const texts = useTexts()
  const goBack = useGoBack(PATHS.friends)
  const title = query.data === undefined ? texts.friends.title : titleOf(query.data)
  return (
    <Screen title={title} onBack={goBack}>
      <Loaded query={query} loading={<LoadingMembers />}>
        {(members) =>
          members.length === 0 ? (
            empty
          ) : (
            <>
              <MemberList members={members} />
              <p className={styles.hint}>{hint}</p>
            </>
          )
        }
      </Loaded>
    </Screen>
  )
}

function FriendsCap() {
  return (
    <Cap>
      <Users className={styles.icon} aria-hidden="true" />
    </Cap>
  )
}

export function FollowingPage() {
  const { friends } = useTexts()
  return (
    <MembersPage
      query={useFollowing()}
      titleOf={(members) => friends.following(members.filter(({ followed }) => followed).length)}
      hint={friends.followingHint}
      empty={
        <EmptyPanel
          picture={<FriendsCap />}
          title={friends.noFollowingTitle}
          text={friends.aloneText}
        >
          <ShareMyLink button={friends.shareMyLink} />
          <ButtonLink variant="secondary" to={PATHS.findFriend}>
            {friends.find}
          </ButtonLink>
        </EmptyPanel>
      }
    />
  )
}

export function FollowersPage() {
  const { friends } = useTexts()
  return (
    <MembersPage
      query={useFollowers()}
      titleOf={(members) => friends.followers(members.length)}
      hint={friends.followersHint}
      empty={
        <EmptyPanel
          picture={<FriendsCap />}
          title={friends.noFollowersTitle}
          text={friends.noFollowersText}
        >
          <ShareMyLink button={friends.shareMyLink} />
        </EmptyPanel>
      }
    />
  )
}
