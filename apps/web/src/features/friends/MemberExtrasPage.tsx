import type { UseQueryResult } from '@tanstack/react-query'
import { useParams } from 'react-router'
import { GhostFrames } from '@/features/beers/FrameGrid'
import { ArrangedBeers } from '@/features/collection/ArrangedBeers'
import type { CollectedBeer } from '@/features/collection/collectedBeer'
import { CollectionHeader } from '@/features/collection/CollectionHeader'
import { LoadingBeers } from '@/features/collection/LoadingCollection'
import { LoadingHeader } from '@/features/collection/LoadingHeader'
import { EXTRA_SHELF } from '@/features/extras/extraShelf'
import { FramedExtra } from '@/features/extras/FramedExtra'
import { Bubbles } from '@/shared/components/Rays/Bubbles'
import { usePageTexts } from '@/shared/i18n/pageTexts'
import { useTexts } from '@/shared/i18n/useTexts'
import { EmptyPanel } from '@/shared/page/EmptyPanel'
import { Loaded } from '@/shared/page/Loaded'
import { MemoryNotice } from '@/shared/page/MemoryNotice'
import styles from '@/shared/page/Screen.module.css'
import { memberPath } from '@/shared/paths'
import { useGoBack } from '@/shared/useGoBack'
import layoutStyles from '@/styles/layout.module.css'
import { MemberGate } from './MemberGate'
import { useMemberExtras } from './useFriends'

const GHOSTS = 6

type MemberCansProps = {
  readonly username: string
  readonly extras: UseQueryResult<readonly CollectedBeer[]>
}

function MemberCans({ username, extras }: MemberCansProps) {
  const { collection, extras: words } = useTexts()
  const { memberExtras } = usePageTexts()
  const goBack = useGoBack(memberPath(username))
  const title = memberExtras.title(username)
  const labelOf = ({ name, rating }: CollectedBeer) =>
    rating === null ? name : `${name}, ${collection.rating(rating)}`
  if (extras.data !== undefined && extras.data.length > 0) {
    return (
      <ArrangedBeers
        beers={extras.data}
        owner="member"
        shelf={EXTRA_SHELF}
        header={{ title, onBack: goBack }}
        notice={<MemoryNotice query={extras} />}
        choice={{
          title,
          first: [],
          renderBeer: (shelved, layout) => (
            <div role="img" aria-label={labelOf(shelved)}>
              <FramedExtra shelved={shelved} layout={layout} />
            </div>
          ),
        }}
      />
    )
  }
  return (
    <>
      {extras.isLoading ? (
        <LoadingHeader title={title} onBack={goBack} shelf={EXTRA_SHELF} />
      ) : (
        <CollectionHeader title={title} onBack={goBack} />
      )}
      <div className={layoutStyles.fillingColumn}>
        <Loaded
          query={extras}
          loading={<LoadingBeers text={memberExtras.loading} shelf={EXTRA_SHELF} />}
        >
          {() => <EmptyPanel picture={<GhostFrames count={GHOSTS} />} title={words.emptyTitle} />}
        </Loaded>
      </div>
    </>
  )
}

export function MemberExtrasPage() {
  const { username = '' } = useParams()
  const extras = useMemberExtras(username)
  return (
    <MemberGate>
      {({ data: member }) => (
        <main className={styles.screen}>
          <Bubbles moving behindPage />
          <MemberCans username={member?.username ?? username} extras={extras} />
        </main>
      )}
    </MemberGate>
  )
}
