import { Link, useLoaderData } from 'react-router'
import { photoOf } from '@/features/beers/beerPhotos'
import { ButtonLink } from '@/shared/components/Button/ButtonLink'
import { FoamBank } from '@/shared/components/Foam/FoamBank'
import { Rays } from '@/shared/components/Rays/Rays'
import { StickerTitle } from '@/shared/components/StickerTitle/StickerTitle'
import { useTexts } from '@/shared/i18n/useTexts'
import { PATHS } from '@/shared/paths'
import { GoogleFailure } from './GoogleFailure'
import { GoogleMark } from './GoogleMark'
import styles from './HomePage.module.css'
import { readInvitation } from './invitation'
import type { HomeData } from './openHome'

const BEERS = [
  { place: 'left', photo: photoOf({ name: 'La Factice Blanche', format: 'bottle33' }) },
  { place: 'right', photo: photoOf({ name: 'Songe Creux', format: 'can33' }) },
  { place: 'middle', photo: photoOf({ name: 'La Factice Ambrée', format: 'bottle33' }) },
] as const

function Welcome() {
  const { home } = useTexts()
  if (readInvitation() !== null) return <p className={styles.promise}>{home.promise}</p>
  return (
    <div className={styles.beta}>
      <h2 className={styles.betaTitle}>{home.betaTitle}</h2>
      <p>{home.betaText}</p>
    </div>
  )
}

export function HomePage() {
  const { about, common, home } = useTexts()
  const { googleAddress, problem } = useLoaderData<HomeData>()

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
        {problem === null ? <Welcome /> : <GoogleFailure problem={problem} />}
        <ButtonLink to={googleAddress} variant="secondary" reloadDocument>
          <GoogleMark />
          {home.signInWithGoogle}
        </ButtonLink>
        <ButtonLink to={PATHS.signIn}>{home.signInByEmail}</ButtonLink>
        <p className={styles.legal}>{home.legal}</p>
        <nav className={styles.about} aria-label={about.title}>
          <Link to={PATHS.privacy}>{about.privacy}</Link>
          <Link to={PATHS.legalNotice}>{about.legalNotice}</Link>
        </nav>
      </div>
    </main>
  )
}
