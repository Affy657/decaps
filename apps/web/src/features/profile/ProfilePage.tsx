import type { ReactNode } from 'react'
import { useProfile } from '@/features/account/useProfile'
import type { Collection } from '@/features/collection/collectedBeer'
import { useCollection } from '@/features/collection/useCollection'
import { OutageScreen } from '@/features/outage/OutageScreen'
import type { Profile, Tier } from '@/shared/api/client'
import { FoamPanel } from '@/shared/components/Foam/FoamPanel'
import { Bubbles } from '@/shared/components/Rays/Bubbles'
import { averageRatingOf, countColors, countFormats, rankColors } from './collectionStatistics'
import { EmptyProfile } from './EmptyProfile'
import { favoriteBeersOf } from './favoriteChoice'
import { LoadingLevel, LoadingProfile } from './LoadingProfile'
import { MyAverageRating } from './MyAverageRating'
import { MyColors } from './MyColors'
import { MyFavorites } from './MyFavorites'
import { MyFormats } from './MyFormats'
import { MyLevel } from './MyLevel'
import { ProfileHeader } from './ProfileHeader'
import styles from './ProfilePage.module.css'
import { SentBeers } from './SentBeers'

function MyBeers({ collection }: { readonly collection: Collection }) {
  const { beers } = collection
  return (
    <>
      <MyFavorites favorites={favoriteBeersOf(collection)} />
      <MyColors beerCount={beers.length} colors={rankColors(countColors(beers))} />
      <FoamPanel>
        <MyAverageRating average={averageRatingOf(beers)} />
        <MyFormats formats={countFormats(beers)} />
        <SentBeers />
      </FoamPanel>
    </>
  )
}

type ProfileScreenProps = {
  readonly profile: Profile
  readonly tier?: Tier | null
  readonly level?: ReactNode
  readonly children: ReactNode
}

function ProfileScreen({ profile, tier = null, level, children }: ProfileScreenProps) {
  return (
    <main className={styles.page}>
      <div className={styles.bubbles}>
        <Bubbles moving />
      </div>
      <ProfileHeader profile={profile} tier={tier}>
        {level}
      </ProfileHeader>
      <div className={styles.content}>{children}</div>
    </main>
  )
}

export function ProfilePage() {
  const { data: profile } = useProfile()
  const { collection, problem, retry } = useCollection()
  if (!profile) return null

  if (collection !== undefined) {
    return (
      <ProfileScreen
        profile={profile}
        tier={collection.progress.tier}
        level={<MyLevel {...collection} profile={profile} />}
      >
        {collection.beers.length === 0 ? <EmptyProfile /> : <MyBeers collection={collection} />}
      </ProfileScreen>
    )
  }
  if (problem !== null) {
    return (
      <ProfileScreen profile={profile}>
        <OutageScreen problem={problem} onRetry={retry} />
      </ProfileScreen>
    )
  }
  return (
    <ProfileScreen profile={profile} level={<LoadingLevel />}>
      <LoadingProfile />
    </ProfileScreen>
  )
}
