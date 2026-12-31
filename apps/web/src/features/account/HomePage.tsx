import { useLoaderData } from 'react-router'
import { photoOf } from '@/features/beers/beerPhotos'
import { FoamBank } from '@/shared/components/Foam/FoamBank'
import { Rays } from '@/shared/components/Rays/Rays'
import { StickerTitle } from '@/shared/components/StickerTitle/StickerTitle'
import { useTexts } from '@/shared/i18n/useTexts'
import styles from './HomePage.module.css'
import type { VisitorData } from './receiveVisitor'
import { SignInPanel } from './SignInPanel'

const BEERS = [
  { place: 'left', photo: photoOf({ name: 'La Factice Blanche', format: 'bottle33' }) },
  { place: 'right', photo: photoOf({ name: 'Songe Creux', format: 'can33' }) },
  { place: 'middle', photo: photoOf({ name: 'La Factice Ambrée', format: 'bottle33' }) },
] as const

function Welcome() {
  const { home } = useTexts()
  const { isAsked } = useLoaderData<VisitorData>()
  if (!isAsked) return <p>{home.promise}</p>
  return (
    <>
      <h2>{home.betaTitle}</h2>
      <p>{home.betaText}</p>
    </>
  )
}

export function HomePage() {
  const { common } = useTexts()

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
      <SignInPanel>
        <Welcome />
      </SignInPanel>
    </main>
  )
}
