import { useProfile } from '@/features/account/useProfile'
import { AverageRating } from '@/features/profile/AverageRating'
import { BeerColors } from '@/features/profile/BeerColors'
import { FavoriteTile, FavoriteTiles } from '@/features/profile/FavoriteTiles'
import type { MemberProfile } from '@/shared/api/client'
import { MemberBadge } from '@/shared/components/Badge/MemberBadge'
import { ButtonLink } from '@/shared/components/Button/ButtonLink'
import { FoamPanel } from '@/shared/components/Foam/FoamPanel'
import { fittingWords } from '@/shared/fittingWords'
import { focusOnMount } from '@/shared/focusOnMount'
import { useTexts } from '@/shared/i18n/useTexts'
import { comparisonPath, memberAdditionsPath, memberCollectionPath } from '@/shared/paths'
import { FollowButton } from './FollowButton'
import styles from './MemberDetails.module.css'

export function MemberDetails({ member }: { readonly member: MemberProfile }) {
  const texts = useTexts()
  const { username, description, memberSince, favorites, formatCount, level } = member
  const isAdmin = useProfile().data?.isAdmin === true
  return (
    <>
      <div className={styles.head}>
        <div className={styles.badge}>
          <MemberBadge member={member} />
        </div>
        <div className={styles.words}>
          <h1
            ref={focusOnMount}
            tabIndex={-1}
            className={styles.name}
            style={fittingWords(username)}
          >
            {username}
          </h1>
          {description !== '' && <p className={styles.description}>{description}</p>}
          <p>{texts.profile.memberSince(new Date(memberSince))}</p>
        </div>
        <FollowButton member={member} place="profile" />
        <div className={styles.links}>
          <ButtonLink variant="secondary" to={memberCollectionPath(username)}>
            {texts.memberCollection.see}
          </ButtonLink>
          <ButtonLink variant="secondary" to={comparisonPath(username)}>
            {texts.comparison.compare}
          </ButtonLink>
        </div>
      </div>
      {favorites.length > 0 && (
        <FavoriteTiles title={texts.profile.theirFavorites}>
          {favorites.map(({ beerId, beerName, beerColor, catalogPhoto, format }) => (
            <FavoriteTile
              key={beerId}
              beer={{ id: beerId, name: beerName, color: beerColor, catalogPhoto }}
              format={format}
            />
          ))}
        </FavoriteTiles>
      )}
      <BeerColors beerCount={member.beerCount} colors={member.colors} />
      <FoamPanel>
        <div className={styles.statistics}>
          <AverageRating average={member.averageRating} />
          <ul className={styles.figures}>
            <li>
              <strong className={styles.figure}>{texts.collection.formats(formatCount)}</strong>
              {texts.profile.formatsHint}
            </li>
            <li>
              <strong className={styles.figure}>{texts.newBeer.level(level)}</strong>
              {texts.profile.levelHint}
            </li>
          </ul>
        </div>
        {isAdmin && (
          <div className={styles.admin}>
            <ButtonLink variant="ghost" to={memberAdditionsPath(username)}>
              {texts.admin.seeAdditions(username)}
            </ButtonLink>
          </div>
        )}
      </FoamPanel>
    </>
  )
}
