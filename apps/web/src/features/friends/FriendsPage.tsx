import { ChartNoAxesColumnDecreasing, Search, Trophy } from 'lucide-react'
import { useNavigate } from 'react-router'
import { SectionHeading } from '@/features/profile/SectionHeading'
import { ButtonLink } from '@/shared/components/Button/ButtonLink'
import { FoamPanel } from '@/shared/components/Foam/FoamPanel'
import { IconButton } from '@/shared/components/IconButton/IconButton'
import { useTexts } from '@/shared/i18n/useTexts'
import { PATHS } from '@/shared/paths'
import { AllPiles } from './AllPiles'
import { EmptyMessage } from './EmptyPanel'
import styles from './FriendsPage.module.css'
import { Loaded } from './Loaded'
import { MyFollowers } from './MyFollowers'
import { OtherPlaces } from './OtherPlaces'
import { GhostPodium, Podium } from './Podium'
import { PODIUM_PLACES, rankPiles, type RankedPile } from './ranking'
import { Screen } from './Screen'
import { ShareMyLink } from './ShareMyLink'
import { useLeaderboard } from './useFriends'
import { useLeaderboardView, type LeaderboardView } from './useLeaderboardView'

type ViewButtonProps = {
  readonly view: LeaderboardView
  readonly onShow: (view: LeaderboardView) => void
}

function ViewButton({ view, onShow }: ViewButtonProps) {
  const { friends } = useTexts()
  const isPodium = view === 'podium'
  return (
    <IconButton
      icon={isPodium ? ChartNoAxesColumnDecreasing : Trophy}
      ariaLabel={isPodium ? friends.seeAllPiles : friends.seePodium}
      variant="highlighted"
      onClick={() => onShow(isPodium ? 'piles' : 'podium')}
    />
  )
}

function LoadingPiles() {
  const { friends } = useTexts()
  return (
    <>
      <output className={styles.loading}>{friends.stacking}</output>
      <GhostPodium />
      <FoamPanel>{null}</FoamPanel>
    </>
  )
}

function LookForFriends() {
  const { friends } = useTexts()
  return (
    <EmptyMessage title={friends.aloneTitle}>
      <div className={styles.choices}>
        <ShareMyLink button={friends.share} />
        <ButtonLink variant="secondary" to={PATHS.findFriend}>
          <Search aria-hidden="true" />
          {friends.search}
        </ButtonLink>
      </div>
    </EmptyMessage>
  )
}

function RankingHeading({ friendCount }: { readonly friendCount: number }) {
  const { common, friends } = useTexts()
  return (
    <div className={styles.heading}>
      <SectionHeading
        title={friends.leaderboard}
        info={{ ariaLabel: common.about(friends.leaderboard), text: friends.leaderboardRule }}
      >
        <ButtonLink variant="ghost" to={PATHS.following}>
          {friends.following(friendCount)}
        </ButtonLink>
      </SectionHeading>
    </div>
  )
}

type RankingProps = {
  readonly piles: readonly RankedPile[]
  readonly view: LeaderboardView
}

function Ranking({ piles, view }: RankingProps) {
  const others = piles.slice(PODIUM_PLACES)
  const friendCount = piles.length - 1
  const hasPodium = view === 'podium' || others.length === 0
  return (
    <>
      {friendCount > 0 && <RankingHeading friendCount={friendCount} />}
      {hasPodium ? <Podium piles={piles.slice(0, PODIUM_PLACES)} /> : <AllPiles piles={piles} />}
      <FoamPanel>
        <div className={styles.panel}>
          {friendCount === 0 && <LookForFriends />}
          {hasPodium && <OtherPlaces piles={others} />}
          <MyFollowers />
        </div>
      </FoamPanel>
    </>
  )
}

export function FriendsPage() {
  const { friends } = useTexts()
  const navigate = useNavigate()
  const leaderboard = useLeaderboard()
  const { view, show } = useLeaderboardView()
  const hasOtherView = (leaderboard.data?.length ?? 0) > PODIUM_PLACES
  return (
    <Screen
      title={friends.title}
      aside={
        <>
          {hasOtherView && <ViewButton view={view} onShow={show} />}
          <IconButton
            icon={Search}
            ariaLabel={friends.find}
            variant="highlighted"
            onClick={() => void navigate(PATHS.findFriend)}
          />
          <ShareMyLink />
        </>
      }
    >
      <Loaded query={leaderboard} loading={<LoadingPiles />}>
        {(piles) => <Ranking piles={rankPiles(piles)} view={view} />}
      </Loaded>
    </Screen>
  )
}
