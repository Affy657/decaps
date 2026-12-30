import { clsx } from 'clsx'
import { useParams } from 'react-router'
import { pourOf } from '@/features/beers/pour'
import favoriteStyles from '@/features/profile/FavoriteBeer.module.css'
import { FavoriteShelf } from '@/features/profile/FavoriteShelf'
import { FiguresCard } from '@/features/profile/FiguresCard'
import figureStyles from '@/features/profile/FigureTile.module.css'
import { MemberWords } from '@/features/profile/MemberWords'
import { SectionHeading } from '@/features/profile/SectionHeading'
import { CrimpedFrame } from '@/shared/components/CrimpedFrame/CrimpedFrame'
import { GhostBadge } from '@/shared/components/Ghosts/GhostBadge'
import { GhostButton } from '@/shared/components/Ghosts/GhostButton'
import { GhostLine } from '@/shared/components/Ghosts/GhostLine'
import { Ghosts } from '@/shared/components/Ghosts/Ghosts'
import { useTexts } from '@/shared/i18n/useTexts'
import { placesOf } from '@/shared/placesOf'
import agreementStyles from './Agreement.module.css'
import styles from './GhostMember.module.css'
import detailStyles from './MemberDetails.module.css'

const FIGURES = 4
const FAVORITES = 4

export function GhostMemberWords() {
  const { username = '' } = useParams()
  return (
    <>
      <MemberWords username={username} description="" />
      <span className={styles.action} aria-hidden="true">
        <GhostButton shape="chip" />
      </span>
    </>
  )
}

function GhostFigure() {
  return (
    <li>
      <span className={figureStyles.figure}>
        <span className={clsx(figureStyles.picture, styles.cap)}>
          <GhostBadge />
        </span>
        <span className={clsx(figureStyles.value, styles.value)}>
          <GhostLine length="full" />
        </span>
        <span className={styles.noun}>
          <GhostLine length="full" />
        </span>
      </span>
    </li>
  )
}

export function GhostMember() {
  const { profile } = useTexts()
  return (
    <Ghosts>
      <FiguresCard>
        {placesOf(FIGURES).map((figure) => (
          <GhostFigure key={figure} />
        ))}
      </FiguresCard>
      <div className={agreementStyles.agreement} data-surface="light">
        <GhostLine length="full" />
      </div>
      <div className={detailStyles.favorites}>
        <SectionHeading title={profile.theirFavorites} />
        <FavoriteShelf title={profile.theirFavorites}>
          {placesOf(FAVORITES).map((place) => (
            <li key={place} className={favoriteStyles.place} style={pourOf(place)}>
              <span className={favoriteStyles.beer}>
                <CrimpedFrame shape="portrait" look="filling" />
                <GhostLine length="long" />
              </span>
            </li>
          ))}
        </FavoriteShelf>
      </div>
    </Ghosts>
  )
}
