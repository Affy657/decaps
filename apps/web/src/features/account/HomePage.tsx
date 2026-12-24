import { Link } from 'react-router'
import { photoOf } from '@/features/beers/beerPhotos'
import { ButtonLink } from '@/shared/components/Button/ButtonLink'
import { FoamBank } from '@/shared/components/Foam/FoamBank'
import { Rays } from '@/shared/components/Rays/Rays'
import { StickerTitle } from '@/shared/components/StickerTitle/StickerTitle'
import { useTexts } from '@/shared/i18n/useTexts'
import { PATHS } from '@/shared/paths'
import styles from './HomePage.module.css'
import { readInvitation } from './invitation'

const BEERS = [
  { place: 'left', photo: photoOf({ name: 'La Factice Blanche', format: 'bottle33' }) },
  { place: 'right', photo: photoOf({ name: 'Songe Creux', format: 'can33' }) },
  { place: 'middle', photo: photoOf({ name: 'La Factice Ambrée', format: 'bottle33' }) },
] as const

function PrivateBeta() {
  const { home } = useTexts()
  return (
    <div className={styles.beta}>
      <h2 className={styles.betaTitle}>{home.betaTitle}</h2>
      <p>{home.betaText}</p>
    </div>
  )
}

export function HomePage() {
  const { about, common, home } = useTexts()
  const isInvited = readInvitation() !== null

  return (
    <main className={styles.screen}>
      <Rays />
      <div className={styles.stage}>
        <div className={styles.title}>
          <StickerTitle size="xl">{common.appName}</StickerTitle>
        </div>
        {BEERS.map(({ place, photo }) => (
          <img key={place} className={styles[place]} src={photo} alt="" />
        ))}
        <div className={styles.foam}>
          <FoamBank />
        </div>
      </div>
      <div className={styles.panel} data-surface="light">
        {isInvited ? <p className={styles.promise}>{home.promise}</p> : <PrivateBeta />}
        <ButtonLink to={PATHS.signIn}>{isInvited ? home.signInByEmail : home.signIn}</ButtonLink>
        <p className={styles.legal}>{home.legal}</p>
        <nav className={styles.about} aria-label={about.title}>
          <Link to={PATHS.privacy}>{about.privacy}</Link>
          <Link to={PATHS.legalNotice}>{about.legalNotice}</Link>
        </nav>
      </div>
    </main>
  )
}
