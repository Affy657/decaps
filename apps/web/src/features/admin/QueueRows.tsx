import { Factory } from 'lucide-react'
import type {
  AdditionToCheck,
  BeerToComplete,
  BreweryToComplete,
  ChangeToCheck,
  ClaimToCheck,
  ExtraToCheck,
  FeedbackToCheck,
  ReportToCheck,
} from '@/shared/api/client'
import { MemberBadge } from '@/shared/components/Badge/MemberBadge'
import { Cap } from '@/shared/components/Cap/Cap'
import { PATHS } from '@/shared/paths'
import { AdditionPhoto } from './AdditionPhoto'
import styles from './AdminPages.module.css'
import { entryPath, knownBreweryPath } from './adminPaths'
import { AdminRow } from './AdminRow'
import { EntryFrame } from '@/features/beers/EntryFrame'
import { StatusTag } from './StatusTag'
import { useAdminTexts } from './useAdminTexts'
import { useDayName } from './useDayName'

export type RowProps<Waiting> = {
  readonly waiting: Waiting
  readonly readAt: number
}

export function ReportRow({ waiting: report, readAt }: RowProps<ReportToCheck>) {
  const admin = useAdminTexts()
  const dayName = useDayName(readAt)
  return (
    <AdminRow
      picture={<MemberBadge member={report} />}
      title={report.username}
      detail={admin.reported[report.subject](dayName(report.reportedAt))}
      to={`${PATHS.reports}/${report.id}`}
    />
  )
}

export function AdditionRow({ waiting: addition, readAt }: RowProps<AdditionToCheck>) {
  const admin = useAdminTexts()
  const dayName = useDayName(readAt)
  return (
    <AdminRow
      picture={<AdditionPhoto photo={addition.photo} />}
      title={addition.beer.name}
      detail={admin.addedBy(dayName(addition.addedAt), addition.member)}
      to={`${PATHS.reviews}/${addition.id}`}
    >
      {addition.lookAlikes.length > 0 && (
        <StatusTag tone="waiting">{admin.possibleDuplicate}</StatusTag>
      )}
      {addition.similarCode !== null && <StatusTag tone="waiting">{admin.doubtfulCode}</StatusTag>}
    </AdminRow>
  )
}

export function ExtraRow({ waiting: addition, readAt }: RowProps<ExtraToCheck>) {
  const admin = useAdminTexts()
  const dayName = useDayName(readAt)
  return (
    <AdminRow
      picture={<AdditionPhoto photo={addition.photo} />}
      title={addition.extra.name}
      detail={admin.addedBy(dayName(addition.addedAt), addition.member)}
      to={`${PATHS.extraReviews}/${addition.id}`}
    />
  )
}

export function ClaimRow({ waiting: claim, readAt }: RowProps<ClaimToCheck>) {
  const admin = useAdminTexts()
  const dayName = useDayName(readAt)
  return (
    <AdminRow
      picture={<EntryFrame beer={claim.disputed} />}
      title={claim.disputed.name}
      detail={admin.addedBy(dayName(claim.claimedAt), claim.member)}
      to={`${PATHS.claims}/${claim.id}`}
    />
  )
}

export function ChangeRow({ waiting: change, readAt }: RowProps<ChangeToCheck>) {
  const admin = useAdminTexts()
  const { id, beer, corrections, member, requestedAt } = change
  const day = useDayName(readAt)(requestedAt)
  const onlyField = corrections.length === 1 ? corrections[0]?.field : undefined
  return (
    <AdminRow
      picture={<EntryFrame beer={beer} />}
      title={beer.name}
      detail={admin.addedBy(
        onlyField === undefined ? admin.severalChanges(day, corrections.length) : day,
        member,
      )}
      to={`${PATHS.changes}/${id}`}
    >
      {onlyField !== undefined && <StatusTag tone="waiting">{admin.fields[onlyField]}</StatusTag>}
    </AdminRow>
  )
}

export function FeedbackRow({ waiting: feedback, readAt }: RowProps<FeedbackToCheck>) {
  const admin = useAdminTexts()
  const dayName = useDayName(readAt)
  const { id, kind, text, username, sentAt } = feedback
  return (
    <AdminRow
      picture={<MemberBadge member={feedback} />}
      title={text}
      detail={admin.addedBy(admin.received[kind](dayName(sentAt)), username)}
      to={`${PATHS.receivedFeedback}/${id}`}
    />
  )
}

export function BeerToCompleteRow({ waiting: beer, readAt }: RowProps<BeerToComplete>) {
  const admin = useAdminTexts()
  const dayName = useDayName(readAt)
  const { id, name, memberCount, addedAt, toCheck, isBlank } = beer
  const gaps = admin.gaps(beer.gaps.map((gap) => admin.beerGaps[gap]))
  const describe = () => {
    if (addedAt !== null) return admin.addedByMember(dayName(addedAt), isBlank ? null : gaps)
    return isBlank ? admin.memberCount(memberCount) : gaps
  }
  return (
    <AdminRow
      picture={<EntryFrame beer={beer} />}
      title={name}
      detail={describe()}
      to={entryPath(id)}
    >
      {toCheck && <StatusTag tone="waiting">{admin.statuses.toCheck}</StatusTag>}
      {isBlank && <StatusTag tone="bad">{admin.blank}</StatusTag>}
    </AdminRow>
  )
}

export function BreweryToCompleteRow({ brewery }: { readonly brewery: BreweryToComplete }) {
  const admin = useAdminTexts()
  const { id, name, beerCount, isBlank, gaps } = brewery
  return (
    <AdminRow
      picture={
        <Cap>
          <Factory className={styles.icon} />
        </Cap>
      }
      title={name}
      detail={
        isBlank ? admin.beerCount(beerCount) : admin.gaps(gaps.map((gap) => admin.breweryGaps[gap]))
      }
      to={knownBreweryPath(id)}
    >
      {isBlank && <StatusTag tone="bad">{admin.blank}</StatusTag>}
    </AdminRow>
  )
}
