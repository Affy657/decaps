import type { UseQueryResult } from '@tanstack/react-query'
import { Users } from 'lucide-react'
import type { ReactNode } from 'react'
import type { MemberSummary } from '@/shared/api/client'
import { ButtonLink } from '@/shared/components/Button/ButtonLink'
import { Cap } from '@/shared/components/Cap/Cap'
import { useTexts } from '@/shared/i18n/useTexts'
import { EmptyPanel } from '@/shared/page/EmptyPanel'
import { Loaded } from '@/shared/page/Loaded'
import { Screen } from '@/shared/page/Screen'
import { SearchedList } from '@/shared/page/SearchedList'
import { PATHS } from '@/shared/paths'
import { useGoBack } from '@/shared/useGoBack'
import { FindFriendButton } from './FriendsScreen'
import { GhostMembers } from './GhostMembers'
import { MemberList } from './MemberList'
import styles from './MembersPage.module.css'
import { PeopleCounts } from './PeopleCounts'
import { ShareMyLink } from './ShareMyLink'
import { useFollowers, useFollowing } from './useFriends'

type MembersPageProps = {
  readonly query: UseQueryResult<readonly MemberSummary[]>
  readonly empty: ReactNode
}

function MembersPage({ query, empty }: MembersPageProps) {
  const texts = useTexts()
  const goBack = useGoBack(PATHS.profile)
  return (
    <Screen
      title={texts.friends.people}
      onBack={goBack}
      aside={
        <>
          <FindFriendButton />
          <ShareMyLink />
        </>
      }
    >
      <div className={styles.counts}>
        <PeopleCounts place="page" />
      </div>
      <Loaded query={query} loading={<GhostMembers />}>
        {(members) =>
          members.length === 0 ? (
            empty
          ) : (
            <SearchedList
              items={members}
              nameOf={({ username }) => username}
              label={texts.friends.findByUsername}
              nothing={texts.friends.nobodyTitle}
            >
              {(found) => <MemberList members={found} />}
            </SearchedList>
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
      empty={
        <EmptyPanel picture={<FriendsCap />} title={friends.noFollowingTitle}>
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
      empty={
        <EmptyPanel picture={<FriendsCap />} title={friends.noFollowersTitle}>
          <ShareMyLink button={friends.shareMyLink} />
        </EmptyPanel>
      }
    />
  )
}
