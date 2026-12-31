import type { UseQueryResult } from '@tanstack/react-query'
import { useParams } from 'react-router'
import { GhostFrames } from '@/features/beers/FrameGrid'
import { ArrangedBeers } from '@/features/collection/ArrangedBeers'
import type { CollectedBeer } from '@/features/collection/collectedBeer'
import { CollectionHeader } from '@/features/collection/CollectionHeader'
import { LoadingBeers } from '@/features/collection/LoadingCollection'
import { LoadingHeader } from '@/features/collection/LoadingHeader'
import { Bubbles } from '@/shared/components/Rays/Bubbles'
import { useTexts } from '@/shared/i18n/useTexts'
import { EmptyPanel } from '@/shared/page/EmptyPanel'
import { Loaded } from '@/shared/page/Loaded'
import { MemoryNotice } from '@/shared/page/MemoryNotice'
import styles from '@/shared/page/Screen.module.css'
import { memberPath } from '@/shared/paths'
import { useGoBack } from '@/shared/useGoBack'
import layoutStyles from '@/styles/layout.module.css'
import { MemberGate } from './MemberGate'
import { useMemberCollection } from './useFriends'

const FRAMES = 6

type MemberBeersProps = {
  readonly username: string
  readonly beers: UseQueryResult<readonly CollectedBeer[]>
}

function MemberBeers({ username, beers }: MemberBeersProps) {
  const texts = useTexts()
  const goBack = useGoBack(memberPath(username))
  const title = texts.memberCollection.title(username)
  if (beers.data !== undefined && beers.data.length > 0) {
    return (
      <ArrangedBeers
        beers={beers.data}
        owner="member"
        header={{ title, onBack: goBack }}
        notice={<MemoryNotice query={beers} />}
      />
    )
  }
  const Header = beers.isLoading ? LoadingHeader : CollectionHeader
  return (
    <>
      <Header title={title} onBack={goBack} />
      <div className={layoutStyles.fillingColumn}>
        <Loaded query={beers} loading={<LoadingBeers text={texts.memberCollection.loading} />}>
          {() => (
            <EmptyPanel
              picture={<GhostFrames count={FRAMES} />}
              title={texts.memberCollection.emptyTitle}
            />
          )}
        </Loaded>
      </div>
    </>
  )
}

export function MemberCollectionPage() {
  const { username = '' } = useParams()
  const beers = useMemberCollection(username)
  return (
    <MemberGate>
      {({ data: member }) => (
        <main className={styles.screen}>
          <Bubbles moving behindPage />
          <MemberBeers username={member?.username ?? username} beers={beers} />
        </main>
      )}
    </MemberGate>
  )
}
