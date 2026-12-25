import { Ban } from 'lucide-react'
import { useParams } from 'react-router'
import { Problem } from '@/features/account/Problem'
import { Loaded } from '@/features/friends/Loaded'
import { LoadingMembers } from '@/features/friends/MemberList'
import { Screen } from '@/features/friends/Screen'
import type { MemberAddition, MemberAdditions, ReviewStatus } from '@/shared/api/client'
import { Badge } from '@/shared/components/Badge/Badge'
import { Button } from '@/shared/components/Button/Button'
import { initialOf } from '@/shared/domain/member'
import { useTexts } from '@/shared/i18n/useTexts'
import { PATHS } from '@/shared/paths'
import { useGoBack } from '@/shared/useGoBack'
import { entryPath } from './adminPaths'
import { AdditionPhoto } from './AdditionPhoto'
import pages from './AdminPages.module.css'
import { AdminRow } from './AdminRow'
import { ConfirmedAction } from './ConfirmedAction'
import styles from './MemberAdditionsPage.module.css'
import { StatusTag } from './StatusTag'
import { useAdditionBlock, useMemberAdditions } from './useAdmin'
import { useDayName } from './useDayName'

const TONES = {
  toCheck: 'waiting',
  approved: 'good',
  rejected: 'bad',
} as const satisfies Record<ReviewStatus, string>

type MemberProps = {
  readonly member: MemberAdditions
}

function MemberHead({ member }: MemberProps) {
  const { admin, profile } = useTexts()
  const { username, badgeColor, memberSince, addedCount, rejectedCount } = member
  return (
    <div className={styles.head}>
      <Badge color={badgeColor}>{initialOf(username)}</Badge>
      <div className={styles.words}>
        <h2 className={styles.name}>{username}</h2>
        <p>{admin.additionCount(addedCount, rejectedCount)}</p>
        <p>{profile.memberSince(new Date(memberSince))}</p>
      </div>
    </div>
  )
}

type LatestAdditionsProps = {
  readonly additions: readonly MemberAddition[]
  readonly readAt: number
}

function LatestAdditions({ additions, readAt }: LatestAdditionsProps) {
  const { admin } = useTexts()
  const dayName = useDayName(readAt)
  return (
    <section className={pages.section}>
      <h2 className={pages.heading}>{admin.latest}</h2>
      {additions.length === 0 ? (
        <p>{admin.noAddition}</p>
      ) : (
        <ul className={pages.list} aria-label={admin.latest}>
          {additions.map(({ id, photo, beerId, beerName, status, addedAt }) => (
            <AdminRow
              key={id}
              picture={<AdditionPhoto photo={photo} />}
              title={beerName ?? admin.deletedBeer}
              detail={dayName(addedAt)}
              {...(beerId !== null && { to: entryPath(beerId) })}
            >
              <StatusTag tone={TONES[status]}>{admin.statuses[status]}</StatusTag>
            </AdminRow>
          ))}
        </ul>
      )}
    </section>
  )
}

function BlockAdditions({ member: { username, blockedAt } }: MemberProps) {
  const { admin } = useTexts()
  const block = useAdditionBlock(username)
  if (blockedAt === null) {
    return (
      <div className={pages.actions}>
        <p className={styles.hint}>{admin.blockHint}</p>
        <ConfirmedAction
          texts={{
            action: admin.block,
            question: admin.blockQuestion(username),
            text: admin.blockText,
            keep: admin.cancel,
          }}
          change={block}
          variant="danger"
          icon={<Ban className={pages.icon} aria-hidden="true" />}
          onConfirm={() => block.mutate(true)}
        />
      </div>
    )
  }
  return (
    <div className={pages.actions}>
      <p className={styles.hint}>{admin.blockedHint}</p>
      <Problem error={block.error} />
      <Button
        variant="secondary"
        fullWidth
        loading={block.isPending}
        onClick={() => block.mutate(false)}
      >
        {admin.unblock}
      </Button>
    </div>
  )
}

function BlockedBanner({ since }: { readonly since: string }) {
  const { admin } = useTexts()
  return (
    <output className={styles.banner}>
      <Ban className={pages.icon} aria-hidden="true" />
      {admin.blocked(new Date(since))}
    </output>
  )
}

export function MemberAdditionsPage() {
  const { admin } = useTexts()
  const goBack = useGoBack(PATHS.reviews)
  const { username = '' } = useParams()
  const additions = useMemberAdditions(username)
  return (
    <Screen title={admin.additions} onBack={goBack}>
      <Loaded query={additions} loading={<LoadingMembers />}>
        {(member) => (
          <>
            <MemberHead member={member} />
            {member.blockedAt !== null && <BlockedBanner since={member.blockedAt} />}
            <LatestAdditions additions={member.latest} readAt={additions.dataUpdatedAt} />
            <BlockAdditions member={member} />
          </>
        )}
      </Loaded>
    </Screen>
  )
}
