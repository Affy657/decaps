import { useProfile } from '@/features/account/useProfile'
import type { MemberProfile } from '@/shared/api/client'
import { Badge } from '@/shared/components/Badge/Badge'
import { ButtonLink } from '@/shared/components/Button/ButtonLink'
import { Cap } from '@/shared/components/Cap/Cap'
import { StarRating } from '@/shared/components/StarRating/StarRating'
import { BEER_COLORS } from '@/shared/domain/beer'
import { initialOf } from '@/shared/domain/member'
import { nearestRating } from '@/shared/domain/rating'
import { focusOnMount } from '@/shared/focusOnMount'
import { useTexts } from '@/shared/i18n/useTexts'
import { FoamPanel } from './FoamPanel'
import { FollowButton } from './FollowButton'
import styles from './MemberDetails.module.css'
import { memberAdditionsPath } from './memberPath'

type MemberDetailsProps = {
  readonly member: MemberProfile
}

function BeerColors({ member: { beerCount, colors } }: MemberDetailsProps) {
  const texts = useTexts()
  const title = texts.collection.beers(beerCount)
  const uncolored = colors.find(({ color }) => color === null)
  return (
    <section>
      <h2 className={styles.sectionTitle}>{title}</h2>
      <ul className={styles.colors} aria-label={title}>
        {BEER_COLORS.map((color) => (
          <li key={color} className={styles[color]}>
            <Cap>{colors.find((counted) => counted.color === color)?.beerCount ?? 0}</Cap>
            <span className={styles.color}>{texts.collection.colorGroups[color]}</span>
          </li>
        ))}
        {uncolored !== undefined && (
          <li className={styles.uncolored}>
            <Cap>{uncolored.beerCount}</Cap>
            <span className={styles.color}>{texts.profile.uncolored}</span>
          </li>
        )}
      </ul>
    </section>
  )
}

function AverageRating({ member: { averageRating } }: MemberDetailsProps) {
  const texts = useTexts()
  return (
    <div className={styles.average}>
      <Cap>
        {averageRating === null ? (
          <span className={styles.unrated}>{texts.profile.noRating}</span>
        ) : (
          <>
            <span className={styles.averageLabel}>{texts.profile.averageRating}</span>
            <strong className={styles.averageNumber}>
              {texts.beer.ratingNumber(averageRating)}
            </strong>
            <span className={styles.stars} aria-hidden="true">
              <StarRating
                value={nearestRating(averageRating)}
                ariaLabel={texts.profile.averageRating}
                formatValue={texts.beer.ratingValue}
              />
            </span>
          </>
        )}
      </Cap>
    </div>
  )
}

export function MemberDetails({ member }: MemberDetailsProps) {
  const texts = useTexts()
  const { username, badgeColor, memberSince, formatCount, level } = member
  const isAdmin = useProfile().data?.isAdmin === true
  return (
    <>
      <div className={styles.head}>
        <div className={styles.badge}>
          <Badge color={badgeColor}>{initialOf(username)}</Badge>
        </div>
        <div className={styles.words}>
          <h1 ref={focusOnMount} tabIndex={-1} className={styles.name}>
            {username}
          </h1>
          <p>{texts.profile.memberSince(new Date(memberSince))}</p>
        </div>
        <FollowButton member={member} place="profile" />
      </div>
      <BeerColors member={member} />
      <FoamPanel>
        <div className={styles.statistics}>
          <AverageRating member={member} />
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
