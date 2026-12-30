import { StillCrate, type StillBeer } from '@/features/series/StillCrate'
import type { PageTexts } from '@/shared/i18n/pageTexts'
import styles from './FilledAlbums.module.css'

const FULL: readonly StillBeer[] = [
  { name: 'La Factice Blonde', format: 'bottle33', isFound: true },
  { name: 'La Factice Ambrée', format: 'bottle33', isFound: true },
  { name: 'La Factice Blanche', format: 'bottle33', isFound: true },
]
const STARTED: readonly StillBeer[] = [
  { name: 'Songe Creux', format: 'can33', isFound: true },
  { name: 'Pipeau', format: 'bottle33', isFound: true },
  { name: 'Calembour', format: 'bottle33', isFound: false },
  { name: 'Mirage Houblonné', format: 'can33', isFound: false },
  { name: 'Sornette', format: 'bottle33', isFound: false },
]

type FilledAlbumsProps = {
  readonly texts: PageTexts['welcomeTour']
}

export function FilledAlbums({ texts: { albums } }: FilledAlbumsProps) {
  return (
    <div className={styles.albums}>
      <StillCrate title={albums.full} beers={FULL} />
      <StillCrate title={albums.started} beers={STARTED} />
    </div>
  )
}
