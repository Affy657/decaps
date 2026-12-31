import type { ReactNode } from 'react'
import { useProfile } from '@/features/account/useProfile'
import type { Collection } from '@/features/collection/collectedBeer'
import { filteredCollectionPath } from '@/features/collection/collectionView'
import { useCollection } from '@/features/collection/useCollection'
import { OutageScreen } from '@/features/outage/OutageScreen'
import type { Profile, Tier } from '@/shared/api/client'
import { Bubbles } from '@/shared/components/Rays/Bubbles'
import layoutStyles from '@/styles/layout.module.css'
import { countColors, rankColors } from './collectionStatistics'
import { ColorPiles } from './ColorPiles'
import { EmptyProfile } from './EmptyProfile'
import { favoriteBeersOf } from './favoriteChoice'
import { LoadingFigures, LoadingLevel, LoadingProfile } from './LoadingProfile'
import { MemberSince } from './MemberSince'
import { MyFavorites } from './MyFavorites'
import { MyFigures } from './MyFigures'
import { MyLevel } from './MyLevel'
import { ProfileHeader } from './ProfileHeader'
import styles from './ProfilePage.module.css'
import { SentBeers } from './SentBeers'
import { ToolTiles } from './ToolTiles'

type MyBeersProps = {
  readonly collection: Collection
  readonly memberSince: string
}

function MyBeers({ collection, memberSince }: MyBeersProps) {
  const { beers } = collection
  return (
    <>
      <MyFavorites favorites={favoriteBeersOf(collection)} />
      <ColorPiles
        beerCount={beers.length}
        colors={rankColors(countColors(beers))}
        pathOf={filteredCollectionPath}
      />
      <div className={styles.end}>
        <SentBeers />
        <MemberSince date={memberSince} />
      </div>
    </>
  )
}

type ProfileScreenProps = {
  readonly profile: Profile
  readonly people: ReactNode
  readonly tier?: Tier | null
  readonly level?: ReactNode
  readonly figures?: ReactNode
  readonly children: ReactNode
}

function ProfileScreen({
  profile,
  people,
  tier = null,
  level,
  figures,
  children,
}: ProfileScreenProps) {
  return (
    <main className={styles.page}>
      <Bubbles moving behindPage />
      <ProfileHeader profile={profile} tier={tier}>
        {people}
        {level}
      </ProfileHeader>
      <div className={layoutStyles.fillingColumn}>
        {figures}
        <ToolTiles />
        {children}
      </div>
    </main>
  )
}

type ProfilePageProps = {
  readonly people: ReactNode
  readonly seriesFigure: ReactNode
}

export function ProfilePage({ people, seriesFigure }: ProfilePageProps) {
  const { data: profile } = useProfile()
  const { collection, problem, retry } = useCollection()
  if (!profile) return null

  if (collection !== undefined) {
    const { memberSince } = profile
    return (
      <ProfileScreen
        profile={profile}
        people={people}
        tier={collection.progress.tier}
        level={<MyLevel {...collection} profile={profile} />}
        figures={<MyFigures beers={collection.beers} seriesFigure={seriesFigure} />}
      >
        {collection.beers.length === 0 ? (
          <EmptyProfile memberSince={memberSince} />
        ) : (
          <MyBeers collection={collection} memberSince={memberSince} />
        )}
      </ProfileScreen>
    )
  }
  if (problem !== null) {
    return (
      <ProfileScreen profile={profile} people={people}>
        <OutageScreen problem={problem} onRetry={retry} />
      </ProfileScreen>
    )
  }
  return (
    <ProfileScreen
      profile={profile}
      people={people}
      level={<LoadingLevel />}
      figures={<LoadingFigures />}
    >
      <LoadingProfile />
    </ProfileScreen>
  )
}
