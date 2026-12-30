import { GhostFrames } from '@/features/beers/FrameGrid'
import { ButtonLink } from '@/shared/components/Button/ButtonLink'
import { useTexts } from '@/shared/i18n/useTexts'
import { PATHS } from '@/shared/paths'
import { useCurrentTime } from '@/shared/useCurrentTime'
import styles from './ActivityPage.module.css'
import { EmptyPanel } from './EmptyPanel'
import { FeedDay } from './FeedDay'
import { FriendsScreen } from './FriendsScreen'
import { GhostDay } from './GhostDay'
import { groupFeed } from './groupFeed'
import { Loaded } from './Loaded'
import { PlaceTiles } from './PlaceTiles'
import { SentBeerCards } from './SentBeerCards'
import { useFeed, useSentBeers } from './useFriends'

const FRAMES = 6
const GHOST_DAYS = [3, 2, 1]

function LoadingFeed() {
  const texts = useTexts()
  return (
    <>
      <output className={styles.loading}>{texts.activity.loading}</output>
      <div className={styles.cards} aria-hidden="true">
        {GHOST_DAYS.map((beers) => (
          <GhostDay key={beers} beers={beers} />
        ))}
      </div>
    </>
  )
}

function EmptyFeed() {
  const texts = useTexts()
  return (
    <EmptyPanel
      picture={<GhostFrames count={FRAMES} />}
      title={texts.activity.emptyTitle}
      text={texts.activity.emptyText}
    >
      <ButtonLink to={PATHS.findFriend}>{texts.friends.find}</ButtonLink>
    </EmptyPanel>
  )
}

export function ActivityPage() {
  const feed = useFeed()
  const sent = useSentBeers()
  const today = new Date(useCurrentTime(feed.dataUpdatedAt))
  return (
    <FriendsScreen>
      <PlaceTiles />
      {sent.isLoading && sent.failureCount === 0 ? (
        <LoadingFeed />
      ) : (
        <Loaded query={feed} loading={<LoadingFeed />}>
          {(beers) => (
            <>
              <div className={styles.cards}>
                {sent.data !== undefined && (
                  <Loaded query={sent} loading={<LoadingFeed />}>
                    {(sentBeers) => <SentBeerCards sentBeers={sentBeers} />}
                  </Loaded>
                )}
                {groupFeed(beers).map((group) => (
                  <FeedDay key={group.key} group={group} today={today} />
                ))}
              </div>
              {beers.length === 0 && <EmptyFeed />}
            </>
          )}
        </Loaded>
      )}
    </FriendsScreen>
  )
}
