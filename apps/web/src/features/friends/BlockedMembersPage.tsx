import { clsx } from 'clsx'
import { Ban } from 'lucide-react'
import type { MemberSummary } from '@/shared/api/client'
import { MemberBadge } from '@/shared/components/Badge/MemberBadge'
import { Button } from '@/shared/components/Button/Button'
import { Cap } from '@/shared/components/Cap/Cap'
import { GhostButton } from '@/shared/components/Ghosts/GhostButton'
import { Ghosts } from '@/shared/components/Ghosts/Ghosts'
import { fittingWords } from '@/shared/fittingWords'
import { usePageTexts } from '@/shared/i18n/pageTexts'
import { useTexts } from '@/shared/i18n/useTexts'
import { EmptyPanel } from '@/shared/page/EmptyPanel'
import { Loaded } from '@/shared/page/Loaded'
import { Problem } from '@/shared/page/Problem'
import { Screen } from '@/shared/page/Screen'
import { SearchedList } from '@/shared/page/SearchedList'
import { PATHS } from '@/shared/paths'
import { placesOf } from '@/shared/placesOf'
import { useGoBack } from '@/shared/useGoBack'
import styles from './BlockedMembersPage.module.css'
import { GhostMemberRow } from './GhostMemberRow'
import memberListStyles from './MemberList.module.css'
import { useBlockedMembers, useUnblockMember } from './useBlocks'

const GHOST_ROWS = 3

function BlockedMember({ member }: { readonly member: MemberSummary }) {
  const { blockedMembers } = usePageTexts()
  const { username } = member
  const unblocking = useUnblockMember(username)
  return (
    <li className={memberListStyles.row}>
      <span className={memberListStyles.member}>
        <MemberBadge member={member} />
        <span className={memberListStyles.words}>
          <span className={memberListStyles.name} style={fittingWords(username)}>
            {username}
          </span>
        </span>
      </span>
      <div className={styles.action}>
        <Button
          variant="secondary"
          loading={unblocking.isPending}
          aria-label={blockedMembers.unblockMember(username)}
          onClick={() => unblocking.mutate()}
        >
          {blockedMembers.unblock}
        </Button>
      </div>
      {unblocking.error !== null && (
        <div className={styles.problem}>
          <Problem error={unblocking.error} />
        </div>
      )}
    </li>
  )
}

function NobodyBlocked() {
  const { blockedMembers } = usePageTexts()
  return (
    <EmptyPanel
      picture={
        <Cap>
          <Ban className={styles.icon} aria-hidden="true" />
        </Cap>
      }
      title={blockedMembers.nobody}
    />
  )
}

function GhostBlockedMembers() {
  return (
    <Ghosts>
      <div className={memberListStyles.list}>
        {placesOf(GHOST_ROWS).map((place) => (
          <GhostMemberRow key={place}>
            <span className={clsx(styles.action, styles.ghost)}>
              <GhostButton />
            </span>
          </GhostMemberRow>
        ))}
      </div>
    </Ghosts>
  )
}

export function BlockedMembersPage() {
  const { friends, settings } = useTexts()
  const { blockedMembers } = usePageTexts()
  const goBack = useGoBack(PATHS.settings)
  const query = useBlockedMembers()
  return (
    <Screen
      title={settings.blockedMembers}
      info={{ title: settings.blockedMembers, text: blockedMembers.info }}
      onBack={goBack}
    >
      <Loaded query={query} loading={<GhostBlockedMembers />}>
        {(members) =>
          members.length === 0 ? (
            <NobodyBlocked />
          ) : (
            <SearchedList
              items={members}
              nameOf={({ username }) => username}
              label={friends.findByUsername}
              nothing={friends.nobodyTitle}
            >
              {(found) => (
                <div className={memberListStyles.list}>
                  <ul className={memberListStyles.rows}>
                    {found.map((member) => (
                      <BlockedMember key={member.username} member={member} />
                    ))}
                  </ul>
                </div>
              )}
            </SearchedList>
          )
        }
      </Loaded>
    </Screen>
  )
}
