import { Search } from 'lucide-react'
import { Link } from 'react-router'
import { ButtonLink } from '@/shared/components/Button/ButtonLink'
import { InfoBubble } from '@/shared/components/InfoBubble/InfoBubble'
import { useTexts } from '@/shared/i18n/useTexts'
import { PATHS } from '@/shared/paths'
import { EmptyPanel } from './EmptyPanel'
import styles from './FriendsPage.module.css'
import { GhostPiles } from './GhostPiles'
import { Leaderboard, PileColumn } from './Leaderboard'
import { Loaded } from './Loaded'
import { Screen } from './Screen'
import { ShareMyLink } from './ShareMyLink'
import { useFollowers, useLeaderboard } from './useFriends'

function FollowersLink() {
  const texts = useTexts()
  const { data: followers = [] } = useFollowers()
  if (followers.length === 0) return null
  return (
    <Link className={styles.link} to={PATHS.followers}>
      {texts.friends.followers(followers.length)}
    </Link>
  )
}

function SearchLink() {
  const texts = useTexts()
  return (
    <Link className={styles.search} to={PATHS.findFriend}>
      <Search className={styles.icon} aria-hidden="true" />
      {texts.friends.findByUsername}
    </Link>
  )
}

function LoadingPiles() {
  const texts = useTexts()
  return (
    <>
      <SearchLink />
      <div className={styles.top}>
        <output className={styles.heading}>{texts.friends.stacking}</output>
      </div>
      <div className={styles.loading}>
        <GhostPiles />
      </div>
    </>
  )
}

export function FriendsPage() {
  const texts = useTexts()
  const leaderboard = useLeaderboard()
  return (
    <Screen title={texts.friends.title} aside={<ShareMyLink />}>
      <Loaded query={leaderboard} loading={<LoadingPiles />}>
        {(piles) => {
          const [mine] = piles
          if (piles.length === 1 && mine !== undefined) {
            return (
              <EmptyPanel
                picture={
                  <GhostPiles>
                    <PileColumn falling pile={mine} tallest={mine.beerCount} />
                  </GhostPiles>
                }
                title={texts.friends.aloneTitle}
              >
                <div className={styles.choices}>
                  <ShareMyLink button={texts.friends.share} />
                  <ButtonLink variant="secondary" to={PATHS.findFriend}>
                    <Search aria-hidden="true" />
                    {texts.friends.search}
                  </ButtonLink>
                </div>
                <FollowersLink />
              </EmptyPanel>
            )
          }
          return (
            <>
              <SearchLink />
              <div className={styles.top}>
                <InfoBubble
                  ariaLabel={texts.common.about(texts.friends.leaderboard)}
                  text={texts.friends.leaderboardRule}
                >
                  <h2 className={styles.heading}>{texts.friends.leaderboard}</h2>
                </InfoBubble>
                <div className={styles.links}>
                  <Link className={styles.link} to={PATHS.following}>
                    {texts.friends.following(piles.length - 1)}
                  </Link>
                  <FollowersLink />
                </div>
              </div>
              <Leaderboard piles={piles} />
            </>
          )
        }}
      </Loaded>
    </Screen>
  )
}
