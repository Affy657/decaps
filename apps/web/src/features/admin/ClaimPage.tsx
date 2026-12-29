import { Check, ChevronRight } from 'lucide-react'
import { useNavigate, useParams, useSearchParams } from 'react-router'
import { Problem } from '@/features/account/Problem'
import { FoamPanel } from '@/shared/components/Foam/FoamPanel'
import { Loaded } from '@/features/friends/Loaded'
import { LoadingMembers } from '@/features/friends/MemberList'
import type { BeerSuggestion, ClaimToCheck } from '@/shared/api/client'
import { Button } from '@/shared/components/Button/Button'
import { Card } from '@/shared/components/Card/Card'
import { PATHS } from '@/shared/paths'
import styles from './AdminPages.module.css'
import { chosenBeer, claimPath } from './adminPaths'
import { ChooseEntry, NoEntry } from './ChooseEntry'
import { ConfirmedAction } from './ConfirmedAction'
import { EntryFrame } from '@/features/beers/EntryFrame'
import { PairFrames, PairNames } from './PairOfBeers'
import { ReviewFacts, Source } from './ReviewFacts'
import { ReviewScreen, type ReviewedProps } from './ReviewScreen'
import { SideBySide } from './SideBySide'
import { useApproveClaim, useChosenEntries, useRejectClaim, type ChosenBeer } from './useAdmin'
import { useAdminTexts } from './useAdminTexts'

type ClaimProps = ReviewedProps<ClaimToCheck>

function RejectClaim({ review, onHandled }: Omit<ClaimProps, 'readAt'>) {
  const admin = useAdminTexts()
  const rejection = useRejectClaim(review.id)
  return (
    <ConfirmedAction
      texts={admin.rejectClaim}
      change={rejection}
      variant="ghostDanger"
      onConfirm={() => rejection.mutate(undefined, { onSuccess: onHandled })}
    />
  )
}

function ClaimSource({ review, readAt }: Omit<ClaimProps, 'onHandled'>) {
  const { gtin, member, claimedAt } = review
  return <Source member={member} sentAt={claimedAt} readAt={readAt} gtin={gtin} />
}

function CompareBeers({
  right,
  ...claim
}: ClaimProps & { readonly right: Omit<BeerSuggestion, 'alcoholByVolume'> }) {
  const admin = useAdminTexts()
  const { review, onHandled } = claim
  const { disputed } = review
  const approval = useApproveClaim(review)
  const approve = () =>
    approval.mutate(review.right === null ? right.id : null, { onSuccess: onHandled })
  return (
    <SideBySide
      facts={
        <PairFrames
          left={{ beer: disputed, tone: 'bad', tag: admin.disputed }}
          right={{ beer: right, tone: 'good', tag: admin.proposed }}
          direction={ChevronRight}
        />
      }
    >
      <FoamPanel>
        <div className={styles.details}>
          <PairNames left={disputed} right={right} />
          <ClaimSource {...claim} />
          <Card>
            <p className={styles.text}>{admin.claimText}</p>
          </Card>
          <Problem error={approval.error} />
          <Button fullWidth loading={approval.isPending} onClick={approve}>
            <Check className={styles.icon} aria-hidden="true" />
            {admin.approveClaim}
          </Button>
          <RejectClaim {...claim} />
        </div>
      </FoamPanel>
    </SideBySide>
  )
}

function ChosenRight({ chosen, ...claim }: ClaimProps & { readonly chosen: ChosenBeer }) {
  const navigate = useNavigate()
  const search = useChosenEntries([chosen])
  const onHandled = () => void navigate(PATHS.reviews, { replace: true })
  return (
    <Loaded query={search} loading={<LoadingMembers />}>
      {([right]) =>
        right === undefined ? (
          <NoEntry />
        ) : (
          <CompareBeers {...claim} right={right} onHandled={onHandled} />
        )
      }
    </Loaded>
  )
}

function ChooseRight(claim: ClaimProps) {
  const admin = useAdminTexts()
  const { id, disputed, name, member } = claim.review
  return (
    <SideBySide
      facts={
        <ReviewFacts picture={<EntryFrame beer={disputed} />} name={disputed.name}>
          <ClaimSource {...claim} />
        </ReviewFacts>
      }
    >
      <div className={styles.choice}>
        {name !== null && <p className={styles.hint}>{admin.claimedName(name, member)}</p>}
        <ChooseEntry
          except={disputed.id}
          startWith={name ?? ''}
          pathOf={(entry) => claimPath(id, entry)}
        />
        <div className={styles.actions}>
          <RejectClaim {...claim} />
        </div>
      </div>
    </SideBySide>
  )
}

function Claim(claim: ClaimProps) {
  const [address] = useSearchParams()
  const chosen = chosenBeer(address.get('beer'), address.get('name'))
  const { right } = claim.review
  if (right !== null) return <CompareBeers {...claim} right={right} />
  return chosen === null ? <ChooseRight {...claim} /> : <ChosenRight {...claim} chosen={chosen} />
}

export function ClaimPage() {
  const admin = useAdminTexts()
  const { claimId } = useParams()
  return (
    <ReviewScreen
      titleOf={() => admin.checkCode}
      find={({ claims }) => claims.find(({ id }) => id === claimId)}
    >
      {(claim) => <Claim {...claim} />}
    </ReviewScreen>
  )
}
