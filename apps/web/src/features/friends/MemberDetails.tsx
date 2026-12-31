import type { ReactNode } from 'react'
import { useProfile } from '@/features/account/useProfile'
import { shownName } from '@/features/beers/shownName'
import { filteredMemberCollectionPath } from '@/features/collection/collectionView'
import { rankColors } from '@/features/profile/collectionStatistics'
import { ColorPiles } from '@/features/profile/ColorPiles'
import { FavoriteBeer } from '@/features/profile/FavoriteBeer'
import { FavoriteShelf } from '@/features/profile/FavoriteShelf'
import { MemberSince } from '@/features/profile/MemberSince'
import { SectionHeading } from '@/features/profile/SectionHeading'
import type { MemberProfile } from '@/shared/api/client'
import { ButtonLink } from '@/shared/components/Button/ButtonLink'
import { FoamPanel } from '@/shared/components/Foam/FoamPanel'
import { useTexts } from '@/shared/i18n/useTexts'
import { EmptyMessage } from '@/shared/page/EmptyPanel'
import { memberAdditionsPath, memberCollectionPath } from '@/shared/paths'
import { Agreement } from './Agreement'
import { CommonBeers } from './CommonBeers'
import styles from './MemberDetails.module.css'
import { MemberFigures } from './MemberFigures'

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

type MemberDetailsProps = {
  readonly member: MemberProfile
  readonly seriesFigure: ReactNode
}

export function MemberDetails({ member, seriesFigure }: MemberDetailsProps) {
  const { admin, memberCollection } = useTexts()
  const isAdmin = useProfile().data?.isAdmin === true
  const { username, beerCount, commonBeerCount } = member
  return (
    <>
      <MemberFigures member={member} seriesFigure={seriesFigure} />
      {commonBeerCount > 0 && <Agreement username={username} />}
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
