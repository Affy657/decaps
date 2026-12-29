import { useProfile } from '@/features/account/useProfile'
import { shownName } from '@/features/beers/shownName'
import { filteredMemberCollectionPath } from '@/features/collection/collectionView'
import { useCollectionQuery } from '@/features/collection/useCollection'
import { rankColors } from '@/features/profile/collectionStatistics'
import { ColorPiles } from '@/features/profile/ColorPiles'
import { FavoriteBeer } from '@/features/profile/FavoriteBeer'
import { FavoriteShelf } from '@/features/profile/FavoriteShelf'
import { MemberSince } from '@/features/profile/MemberSince'
import { MemberWords } from '@/features/profile/MemberWords'
import { SectionHeading } from '@/features/profile/SectionHeading'
import type { MemberProfile } from '@/shared/api/client'
import { MemberBadge } from '@/shared/components/Badge/MemberBadge'
import { ButtonLink } from '@/shared/components/Button/ButtonLink'
import { FoamPanel } from '@/shared/components/Foam/FoamPanel'
import { focusOnMount } from '@/shared/focusOnMount'
import { useTexts } from '@/shared/i18n/useTexts'
import { memberAdditionsPath, memberCollectionPath } from '@/shared/paths'
import { Agreement } from './Agreement'
import { CommonBeers } from './CommonBeers'
import { CommonCap } from './CommonCap'
import { myStatistics } from './comparison'
import { EmptyMessage } from './EmptyPanel'
import { FacingFigures } from './FacingFigures'
import { FollowButton } from './FollowButton'
import { GhostBadge } from './GhostBadge'
import styles from './MemberDetails.module.css'

type TheirFavoritesProps = {
  readonly favorites: MemberProfile['favorites']
}

function TheirFavorites({ favorites }: TheirFavoritesProps) {
  const texts = useTexts()
  const { profile } = texts
  if (favorites.length === 0) return null
  return (
    <section className={styles.favorites}>
      <SectionHeading title={profile.theirFavorites} />
      <FavoriteShelf title={profile.theirFavorites}>
        {favorites.map(({ beerId, beerName, beerColor, catalogPhoto, format }) => (
          <FavoriteBeer
            key={beerId}
            beer={{
              id: beerId,
              name: shownName(beerName, texts),
              color: beerColor,
              catalogPhoto,
            }}
            format={format}
          />
        ))}
      </FavoriteShelf>
    </section>
  )
}

function TheirPiles({ member }: { readonly member: MemberProfile }) {
  const { collection, friends } = useTexts()
  const { username, beerCount, colors } = member
  return (
    <ColorPiles
      beerCount={beerCount}
      colors={rankColors(colors)}
      pathOf={(color) => filteredMemberCollectionPath(username, color)}
    >
      <ButtonLink
        variant="ghost"
        to={memberCollectionPath(username)}
        ariaLabel={friends.seeAllOf(collection.beers(beerCount))}
      >
        {friends.seeAll}
      </ButtonLink>
    </ColorPiles>
  )
}

function YouAndThem({ member }: { readonly member: MemberProfile }) {
  const { data: me } = useProfile()
  const { data: collection } = useCollectionQuery()
  const { username, description, commonBeerCount } = member
  const mine = me && collection && myStatistics(me, collection)
  return (
    <div className={styles.head}>
      <div className={styles.faces}>
        <span className={styles.me}>{mine ? <MemberBadge member={mine} /> : <GhostBadge />}</span>
        <div className={styles.common}>
          <CommonCap username={username} beerCount={commonBeerCount} />
        </div>
        <span className={styles.them}>
          <MemberBadge member={member} />
        </span>
      </div>
      <div className={styles.words}>
        <MemberWords username={username} description={description} nameRef={focusOnMount} />
      </div>
      <FollowButton member={member} place="profile" />
      <FacingFigures mine={mine ?? undefined} theirs={member}>
        {commonBeerCount > 0 && <Agreement username={username} />}
      </FacingFigures>
    </div>
  )
}

export function MemberDetails({ member }: { readonly member: MemberProfile }) {
  const { admin, memberCollection } = useTexts()
  const isAdmin = useProfile().data?.isAdmin === true
  const { username, beerCount, commonBeerCount } = member
  return (
    <>
      <YouAndThem member={member} />
      <TheirFavorites favorites={member.favorites} />
      <FoamPanel>
        {commonBeerCount > 0 && <CommonBeers username={username} beerCount={commonBeerCount} />}
        {beerCount === 0 ? (
          <EmptyMessage title={memberCollection.emptyTitle} />
        ) : (
          <div className={styles.piles}>
            <TheirPiles member={member} />
          </div>
        )}
        {isAdmin && (
          <div className={styles.admin}>
            <ButtonLink variant="ghost" to={memberAdditionsPath(username)}>
              {admin.seeAdditions(username)}
            </ButtonLink>
          </div>
        )}
        <MemberSince date={member.memberSince} />
      </FoamPanel>
    </>
  )
}
